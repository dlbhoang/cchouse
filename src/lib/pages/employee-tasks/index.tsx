"use client";

import dayjs, { type Dayjs } from "dayjs";
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import MobileCards from "@/lib/components/shared/MobileCards";
import { useIsMobile } from "@/lib/hooks/use-mobile";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { appConst } from "@/lib/core/configs/appConst";
import { fileServices } from "@/services/api/services/fileServices";
import employeeTaskApi, {
  EmployeeTaskStatus,
  EmployeeTaskType,
  type IEmployeeTask,
  type IEmployeeTaskCreateRequest,
  type IEmployeeTaskWorkLogRequest,
  type IEmployeeTaskKpi,
} from "@/services/api/employeeTaskApi";

const { Text, Title } = Typography;

type TaskFormValues = Omit<IEmployeeTaskCreateRequest, "DueDate"> & {
  DueDate?: Dayjs;
};

type WorkLogFormValues = Omit<IEmployeeTaskWorkLogRequest, "WorkDate"> & {
  WorkDate?: Dayjs;
};

function getMonday(value: Dayjs) {
  return value.startOf("day").subtract((value.day() + 6) % 7, "day");
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return hours ? `${hours} giờ ${remainingMinutes} phút` : `${minutes} phút`;
}

function statusLabel(status: EmployeeTaskStatus) {
  if (status === EmployeeTaskStatus.Completed) return <Tag color="green">Hoàn thành</Tag>;
  if (status === EmployeeTaskStatus.InProgress) return <Tag color="blue">Đang làm</Tag>;
  return <Tag>Được giao</Tag>;
}

function taskTypeLabel(taskType: EmployeeTaskType) {
  if (taskType === EmployeeTaskType.PropertyEntry) return "Nhập BĐS";
  if (taskType === EmployeeTaskType.PropertyInspection) return "Kiểm tra BĐS";
  return "Công việc chung";
}

export default function EmployeeTasksPage() {
  const { data: session } = useSession();
  const [weekStart, setWeekStart] = useState(() => getMonday(dayjs()));
  const weekKey = weekStart.format("YYYY-MM-DD");
  const { data, error, isLoading, mutate } = employeeTaskApi.useGetBoard(weekKey);
  const board = data?.data;
  const [taskForm] = Form.useForm<TaskFormValues>();
  const [workLogForm] = Form.useForm<WorkLogFormValues>();
  const taskType = Form.useWatch("TaskType", taskForm) ?? EmployeeTaskType.General;
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [workLogTask, setWorkLogTask] = useState<IEmployeeTask>();
  const [propertyTask, setPropertyTask] = useState<IEmployeeTask>();
  const [propertyIdInput, setPropertyIdInput] = useState<number>();
  const [inspectionTask, setInspectionTask] = useState<IEmployeeTask>();
  const [propertyResult, setPropertyResult] = useState("");
  const [saving, setSaving] = useState(false);
  const [reportContent, setReportContent] = useState("");
  const [reportFile, setReportFile] = useState<File>();
  const reportFileInput = useRef<HTMLInputElement>(null);

  const roleId = session?.user?.RoleId ?? 0;
  const canManage = board?.CanManage ?? appConst.MANAGER_ROLES.includes(roleId);

  useEffect(() => {
    setReportContent("");
    setReportFile(undefined);
  }, [weekKey]);

  useEffect(() => {
    setReportContent(board?.MyReport?.Content ?? "");
  }, [board?.MyReport?.Content]);

  useEffect(() => {
    if (!taskModalOpen) return;
    taskForm.resetFields();
    taskForm.setFieldsValue({
      DueDate: dayjs(),
      TaskType: EmployeeTaskType.General,
    });
  }, [taskModalOpen, taskForm]);

  useEffect(() => {
    if (!workLogTask) return;
    workLogForm.resetFields();
    workLogForm.setFieldsValue({
      WorkDate: dayjs(),
      Minutes: 60,
      Description: "",
    });
  }, [workLogTask, workLogForm]);

  const refresh = async () => {
    await mutate();
  };

  const createTask = async (values: TaskFormValues) => {
    if (!values.DueDate) return;
    setSaving(true);
    try {
      const request: IEmployeeTaskCreateRequest = {
        Title: values.Title.trim(),
        Description: values.Description?.trim() ?? "",
        TaskType: values.TaskType,
        PropertyId: values.PropertyId,
        AssigneeId: values.AssigneeId,
        DueDate: values.DueDate.format("YYYY-MM-DD"),
      };
      await employeeTaskApi.createTask(request);
      setTaskModalOpen(false);
      taskForm.resetFields();
      await refresh();
    } catch (requestError) {
      console.error("Could not assign employee task.", requestError);
      message.error("Không thể giao công việc. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const addWorkLog = async (values: WorkLogFormValues) => {
    if (!workLogTask || !values.WorkDate) return;
    setSaving(true);
    try {
      await employeeTaskApi.addWorkLog(workLogTask.Id, {
        WorkDate: values.WorkDate.format("YYYY-MM-DD"),
        Minutes: values.Minutes,
        Description: values.Description.trim(),
      });
      setWorkLogTask(undefined);
      workLogForm.resetFields();
      await refresh();
    } catch (requestError) {
      console.error("Could not save employee work log.", requestError);
      message.error("Không thể ghi nhận công việc. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const completeTask = async (task: IEmployeeTask) => {
    if (task.TaskType === EmployeeTaskType.PropertyInspection) {
      setPropertyResult("");
      setInspectionTask(task);
      return;
    }

    await submitTaskCompletion(task);
  };

  const submitTaskCompletion = async (
    task: IEmployeeTask,
    inspectionResult?: string
  ) => {
    setSaving(true);
    try {
      await employeeTaskApi.completeTask(task.Id, inspectionResult);
      await refresh();
      if (inspectionTask?.Id === task.Id) setInspectionTask(undefined);
    } catch (requestError) {
      console.error("Could not complete employee task.", requestError);
      message.error("Không thể hoàn thành công việc. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const submitInspectionCompletion = async () => {
    if (!inspectionTask) return;
    if (!propertyResult.trim()) {
      message.warning("Vui lòng nhập kết quả kiểm tra bất động sản.");
      return;
    }
    await submitTaskCompletion(inspectionTask, propertyResult.trim());
  };

  const linkProperty = async () => {
    if (!propertyTask || !propertyIdInput) {
      message.warning("Vui lòng nhập mã bất động sản.");
      return;
    }
    setSaving(true);
    try {
      await employeeTaskApi.linkProperty(propertyTask.Id, propertyIdInput);
      setPropertyTask(undefined);
      setPropertyIdInput(undefined);
      await refresh();
    } catch (requestError) {
      console.error("Could not link property to employee task.", requestError);
      message.error("Không thể liên kết bất động sản. Kiểm tra mã và quyền truy cập.");
    } finally {
      setSaving(false);
    }
  };

  const setReportRequirement = async () => {
    if (!board) return;
    setSaving(true);
    try {
      await employeeTaskApi.setWeeklyReportRequirement(
        weekKey,
        !board.WeeklyReportRequired
      );
      await refresh();
    } catch (requestError) {
      console.error("Could not update weekly report requirement.", requestError);
      message.error("Không thể cập nhật yêu cầu báo cáo tuần.");
    } finally {
      setSaving(false);
    }
  };

  const submitReport = async () => {
    if (!reportContent.trim()) {
      message.warning("Vui lòng nhập nội dung báo cáo.");
      return;
    }
    setSaving(true);
    try {
      let attachmentUrl = board?.MyReport?.AttachmentUrl ?? undefined;
      if (reportFile) {
        const [uploadedUrl] = await fileServices.uploadRawFiles(
          [reportFile],
          "Document"
        );
        attachmentUrl = uploadedUrl;
      }
      await employeeTaskApi.submitWeeklyReport(
        weekKey,
        reportContent.trim(),
        attachmentUrl
      );
      setReportFile(undefined);
      setReportContent("");
      await refresh();
    } catch (requestError) {
      console.error("Could not submit weekly employee report.", requestError);
      message.error("Không thể nộp báo cáo tuần. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const taskColumns: ColumnsType<IEmployeeTask> = [
    {
      title: "Công việc",
      dataIndex: "Title",
      render: (_value, task) => (
        <div className="min-w-[220px]">
          <Text strong>{task.Title}</Text>
          <div className="mt-1">
            <Tag color={task.TaskType === EmployeeTaskType.General ? "default" : "blue"}>
              {taskTypeLabel(task.TaskType)}
            </Tag>
          </div>
          {task.PropertyId && (
            <div>
              <a
                href={`/admin/property/${task.PropertyId}`}
                target="_blank"
                rel="noreferrer"
              >
                Mã BĐS #{task.PropertyId}
              </a>
            </div>
          )}
          {task.Description && (
            <div>
              <Text type="secondary">{task.Description}</Text>
            </div>
          )}
        </div>
      ),
    },
    ...(canManage
      ? [
          {
            title: "Nhân viên",
            dataIndex: "AssigneeName",
            width: 150,
          } satisfies ColumnsType<IEmployeeTask>[number],
        ]
      : []),
    {
      title: "Hạn",
      dataIndex: "DueDate",
      width: 120,
      render: (value: string) => dayjs(value).format("DD/MM/YYYY"),
    },
    {
      title: "Trạng thái",
      dataIndex: "Status",
      width: 130,
      render: (status: EmployeeTaskStatus) => statusLabel(status),
    },
    {
      title: "Thời gian đã ghi",
      dataIndex: "TotalMinutes",
      width: 150,
      render: (minutes: number) => formatDuration(minutes),
    },
    ...(!canManage
      ? [
          {
            title: "Thao tác",
            key: "actions",
            width: 220,
            render: (_value: unknown, task: IEmployeeTask) =>
              task.Status === EmployeeTaskStatus.Completed ? (
                <Text type="secondary">Đã hoàn thành</Text>
              ) : (
                <Space wrap>
                  {task.TaskType === EmployeeTaskType.PropertyEntry && !task.PropertyId && (
                    <Button
                      size="small"
                      onClick={() => {
                        setPropertyIdInput(undefined);
                        setPropertyTask(task);
                      }}
                    >
                      Liên kết BĐS
                    </Button>
                  )}
                  <Button
                    size="small"
                    onClick={() => setWorkLogTask(task)}
                  >
                    Ghi thời gian
                  </Button>
                  <Button
                    size="small"
                    type="primary"
                    onClick={() => void completeTask(task)}
                    disabled={
                      task.TaskType === EmployeeTaskType.PropertyEntry
                      && !task.PropertyId
                    }
                    loading={saving}
                  >
                    Hoàn thành
                  </Button>
                </Space>
              ),
          } satisfies ColumnsType<IEmployeeTask>[number],
        ]
      : []),
  ];

  const kpiColumns: ColumnsType<IEmployeeTaskKpi> = [
    { title: "Nhân viên", dataIndex: "EmployeeName", width: 180 },
    {
      title: "Việc được giao",
      dataIndex: "AssignedCount",
      width: 125,
    },
    {
      title: "Hoàn thành",
      dataIndex: "CompletedCount",
      width: 120,
      render: (completed: number, row) => (
        <span>
          {completed} / {row.AssignedCount}
          {row.AssignedCount > 0 && (
            <Text type="secondary">
              {" "}
              ({Math.round((completed / row.AssignedCount) * 100)}%)
            </Text>
          )}
        </span>
      ),
    },
    {
      title: "Thời gian ghi nhận",
      dataIndex: "TotalMinutes",
      width: 160,
      render: (minutes: number) => formatDuration(minutes),
    },
    {
      title: "Báo cáo tuần",
      dataIndex: "ReportSubmitted",
      width: 140,
      render: (submitted: boolean, row) => (
        <Space direction="vertical" size={2}>
          <Tag color={submitted ? "green" : "default"}>
            {submitted ? "Đã nộp" : "Chưa nộp"}
          </Tag>
          {row.ReportAttachmentUrl && (
            <a href={row.ReportAttachmentUrl} target="_blank" rel="noreferrer">
              Mở tệp báo cáo
            </a>
          )}
          {row.ReportContent && (
            <Text type="secondary" className="max-w-[260px]" ellipsis>
              {row.ReportContent}
            </Text>
          )}
        </Space>
      ),
    },
  ];

  if (error) {
    return (
      <div className="p-4 md:p-6">
        <Alert
          type="error"
          showIcon
          message="Không tải được dữ liệu công việc."
          description="Vui lòng tải lại trang hoặc thử lại sau."
        />
      </div>
    );
  }

  const isMobile = useIsMobile();
  const renderTaskDetail = (task: IEmployeeTask) => (
                  <div className="space-y-2 py-1">
                    {task.WorkLogs.length ? (
                      task.WorkLogs.map((log) => (
                        <div
                          key={log.Id}
                          className="flex flex-wrap items-start gap-x-3 gap-y-1"
                        >
                          <Text strong>{dayjs(log.WorkDate).format("DD/MM/YYYY")}</Text>
                          <Tag>{formatDuration(log.Minutes)}</Tag>
                          <Text>{log.Description}</Text>
                        </div>
                      ))
                    ) : (
                      <Text type="secondary">Chưa có nhật ký công việc.</Text>
                    )}
                    {task.PropertyResult && (
                      <Text>
                        <Text strong>Kết quả kiểm tra BĐS: </Text>
                        {task.PropertyResult}
                      </Text>
                    )}
                    {task.CompletionNote && (
                      <Text>
                        <Text strong>Ghi chú hoàn thành: </Text>
                        {task.CompletionNote}
                      </Text>
                    )}
                  </div>
                );

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Title level={3} className="!mb-1">
            Giao việc &amp; KPI
          </Title>
          <Text type="secondary">
            Theo dõi công việc, thời gian tự ghi nhận và báo cáo tuần.
          </Text>
        </div>
        {canManage && (
          <Button
            type="primary"
            onClick={() => {
              taskForm.resetFields();
              taskForm.setFieldsValue({ DueDate: dayjs() });
              setTaskModalOpen(true);
            }}
          >
            Giao việc
          </Button>
        )}
      </div>

      <Card size="small">
        <Space wrap>
          <Text strong>Tuần:</Text>
          <Button
            onClick={() => setWeekStart((value) => value.subtract(7, "day"))}
          >
            Tuần trước
          </Button>
          <DatePicker
            value={weekStart}
            allowClear={false}
            onChange={(value) => value && setWeekStart(getMonday(value))}
            format="[Tuần từ] DD/MM/YYYY"
          />
          <Button
            onClick={() => setWeekStart((value) => value.add(7, "day"))}
          >
            Tuần sau
          </Button>
          <Text type="secondary">
            {weekStart.format("DD/MM")} – {weekStart.add(6, "day").format("DD/MM/YYYY")}
          </Text>
        </Space>
      </Card>

      {isLoading || !board ? (
        <div className="flex justify-center py-16">
          <Spin />
        </div>
      ) : (
        <>
          {canManage && (
            <Card
              title="KPI nhân sự trong tuần"
              extra={
                <Text type="secondary">
                  KPI = số việc hoàn thành / số việc được giao trong tuần
                </Text>
              }
            >
              {isMobile ? (
                <MobileCards
                  data={board.Kpis}
                  cols={kpiColumns}
                  rowKey="EmployeeId"
                  pageSize={10}
                  empty="Chưa có dữ liệu KPI trong tuần này."
                />
              ) : (
              <Table<IEmployeeTaskKpi>
                rowKey="EmployeeId"
                columns={kpiColumns}
                dataSource={board.Kpis}
                pagination={{ pageSize: 10, showSizeChanger: true }}
                scroll={{ x: 760 }}
                locale={{ emptyText: "Chưa có dữ liệu KPI trong tuần này." }}
              />
              )}
            </Card>
          )}

          <Card title="Công việc trong tuần">
            {isMobile ? (
              <MobileCards
                data={board.Tasks}
                cols={taskColumns}
                pageSize={10}
                expand={(task) =>
                  task.WorkLogs.length > 0 || task.CompletionNote || task.PropertyResult ? renderTaskDetail(task) : null
                }
                empty="Chưa có công việc trong tuần này."
              />
            ) : (
            <Table<IEmployeeTask>
              rowKey="Id"
              columns={taskColumns}
              dataSource={board.Tasks}
              loading={isLoading || saving}
              pagination={{ pageSize: 10, showSizeChanger: true }}
              scroll={{ x: 900 }}
              expandable={{
                expandedRowRender: renderTaskDetail,
                rowExpandable: (task) =>
                  task.WorkLogs.length > 0
                  || Boolean(task.CompletionNote)
                  || Boolean(task.PropertyResult),
              }}
              locale={{ emptyText: "Chưa có công việc trong tuần này." }}
            />
            )}
          </Card>

          <Card
            title="Báo cáo tuần"
            extra={
              canManage && (
                <Button
                  type={board.WeeklyReportRequired ? "default" : "primary"}
                  onClick={() => void setReportRequirement()}
                  loading={saving}
                >
                  {board.WeeklyReportRequired
                    ? "Dừng yêu cầu báo cáo"
                    : "Yêu cầu nhân viên nộp báo cáo"}
                </Button>
              )
            }
          >
            {board.WeeklyReportRequired ? (
              <>
                <Alert
                  className="mb-4"
                  type="info"
                  showIcon
                  message="Tuần này đang được yêu cầu nộp báo cáo."
                  description="Nhập nội dung đã thực hiện; có thể đính kèm tệp PDF, Word hoặc Excel."
                />
                {board.MyReport && (
                  <Alert
                    className="mb-4"
                    type="success"
                    message={`Bạn đã nộp báo cáo lúc ${dayjs(board.MyReport.SubmittedAt).format("DD/MM/YYYY HH:mm")}.`}
                  />
                )}
                {!canManage && (
                  <div className="space-y-3">
                    <Input.TextArea
                      value={reportContent || board.MyReport?.Content || ""}
                      onChange={(event) => setReportContent(event.target.value)}
                      rows={5}
                      maxLength={10000}
                      showCount
                      placeholder="Tóm tắt công việc đã làm, kết quả và việc cần tiếp tục..."
                    />
                    <Space wrap>
                      <input
                        ref={reportFileInput}
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx"
                        className="hidden"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          const allowedTypes = [
                            "application/pdf",
                            "application/msword",
                            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                            "application/vnd.ms-excel",
                            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                          ];
                          if (!allowedTypes.includes(file.type)) {
                            message.error("Chỉ nhận tệp PDF, Word hoặc Excel.");
                            event.target.value = "";
                            return;
                          }
                          if (file.size > 7.5 * 1024 * 1024) {
                            message.error("Tệp báo cáo tối đa 7,5MB.");
                            event.target.value = "";
                            return;
                          }
                          setReportFile(file);
                        }}
                      />
                      <Button onClick={() => reportFileInput.current?.click()}>
                        Chọn tệp báo cáo
                      </Button>
                      {reportFile ? (
                        <Text>{reportFile.name}</Text>
                      ) : board.MyReport?.AttachmentUrl ? (
                        <a
                          href={board.MyReport.AttachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Tệp đã nộp
                        </a>
                      ) : (
                        <Text type="secondary">Chưa chọn tệp</Text>
                      )}
                      <Button
                        type="primary"
                        onClick={() => void submitReport()}
                        loading={saving}
                      >
                        {board.MyReport ? "Cập nhật báo cáo" : "Nộp báo cáo"}
                      </Button>
                    </Space>
                  </div>
                )}
              </>
            ) : board.MyReport ? (
              <div className="space-y-2">
                <Text>
                  Báo cáo đã nộp lúc{" "}
                  {dayjs(board.MyReport.SubmittedAt).format("DD/MM/YYYY HH:mm")}
                </Text>
                <p className="whitespace-pre-wrap">{board.MyReport.Content}</p>
                {board.MyReport.AttachmentUrl && (
                  <a
                    href={board.MyReport.AttachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Mở tệp báo cáo
                  </a>
                )}
              </div>
            ) : (
              <Text type="secondary">
                {canManage
                  ? "Chưa bật yêu cầu báo cáo cho tuần này."
                  : "Tuần này chưa có yêu cầu báo cáo."}
              </Text>
            )}
          </Card>
        </>
      )}

      <Modal
        title="Giao công việc"
        open={taskModalOpen}
        onCancel={() => setTaskModalOpen(false)}
        onOk={() => taskForm.submit()}
        okText="Giao việc"
        cancelText="Hủy"
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form<TaskFormValues>
          form={taskForm}
          layout="vertical"
          onFinish={createTask}
        >
          <Form.Item
            label="Loại công việc"
            name="TaskType"
            rules={[{ required: true, message: "Vui lòng chọn loại công việc." }]}
          >
            <Select
              options={[
                { value: EmployeeTaskType.General, label: "Công việc chung" },
                { value: EmployeeTaskType.PropertyEntry, label: "Nhập BĐS" },
                { value: EmployeeTaskType.PropertyInspection, label: "Kiểm tra BĐS" },
              ]}
              onChange={(value: EmployeeTaskType) => {
                if (value !== EmployeeTaskType.PropertyInspection) {
                  taskForm.setFieldValue("PropertyId", undefined);
                }
              }}
            />
          </Form.Item>
          <Form.Item
            label="Tên công việc"
            name="Title"
            rules={[{ required: true, message: "Vui lòng nhập tên công việc." }]}
          >
            <Input maxLength={200} />
          </Form.Item>
          <Form.Item label="Mô tả" name="Description">
            <Input.TextArea rows={3} maxLength={3000} />
          </Form.Item>
          <Form.Item
            label="Nhân viên nhận việc"
            name="AssigneeId"
            rules={[{ required: true, message: "Vui lòng chọn nhân viên." }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              options={board?.Employees.map((employee) => ({
                value: employee.Id,
                label: employee.Name,
              }))}
            />
          </Form.Item>
          {taskType === EmployeeTaskType.PropertyInspection && (
            <Form.Item
              label="Mã BĐS cần kiểm tra"
              name="PropertyId"
              rules={[
                { required: true, message: "Vui lòng nhập mã bất động sản." },
                { type: "number", min: 1, message: "Mã bất động sản không hợp lệ." },
              ]}
              extra="Nhân viên được giao cần có quyền xem BĐS này."
            >
              <InputNumber min={1} precision={0} className="w-full" />
            </Form.Item>
          )}
          {taskType === EmployeeTaskType.PropertyEntry && (
            <Alert
              className="mb-4"
              type="info"
              showIcon
              message="Nhân viên sẽ nhập BĐS mới rồi liên kết mã BĐS vào công việc."
            />
          )}
          <Form.Item
            label="Hạn hoàn thành"
            name="DueDate"
            rules={[{ required: true, message: "Vui lòng chọn hạn hoàn thành." }]}
          >
            <DatePicker className="w-full" format="DD/MM/YYYY" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Ghi nhận công việc: ${workLogTask?.Title ?? ""}`}
        open={Boolean(workLogTask)}
        onCancel={() => setWorkLogTask(undefined)}
        onOk={() => workLogForm.submit()}
        okText="Lưu nhật ký"
        cancelText="Hủy"
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form<WorkLogFormValues>
          form={workLogForm}
          layout="vertical"
          onFinish={addWorkLog}
        >
          <Form.Item
            label="Ngày làm"
            name="WorkDate"
            rules={[{ required: true, message: "Vui lòng chọn ngày làm." }]}
          >
            <DatePicker className="w-full" format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item
            label="Thời gian (phút)"
            name="Minutes"
            rules={[{ required: true, message: "Vui lòng nhập thời gian." }]}
          >
            <InputNumber min={1} max={1440} className="w-full" />
          </Form.Item>
          <Form.Item
            label="Đã làm gì"
            name="Description"
            rules={[{ required: true, message: "Vui lòng mô tả công việc." }]}
          >
            <Input.TextArea rows={4} maxLength={2000} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Liên kết bất động sản"
        open={Boolean(propertyTask)}
        onCancel={() => {
          setPropertyTask(undefined);
          setPropertyIdInput(undefined);
        }}
        onOk={() => void linkProperty()}
        okText="Liên kết"
        cancelText="Hủy"
        confirmLoading={saving}
        destroyOnHidden
      >
        <div className="space-y-3">
          <Text>
            Nhập mã BĐS vừa tạo. Nhân viên chỉ liên kết được bản ghi mình có quyền xem.
          </Text>
          <InputNumber
            min={1}
            precision={0}
            className="w-full"
            value={propertyIdInput}
            onChange={(value) => setPropertyIdInput(value ?? undefined)}
            placeholder="Mã BĐS"
          />
        </div>
      </Modal>

      <Modal
        title={`Kết quả kiểm tra: ${inspectionTask?.Title ?? ""}`}
        open={Boolean(inspectionTask)}
        onCancel={() => setInspectionTask(undefined)}
        onOk={() => void submitInspectionCompletion()}
        okText="Nộp kết quả và hoàn thành"
        cancelText="Hủy"
        confirmLoading={saving}
        destroyOnHidden
      >
        {inspectionTask?.PropertyId && (
          <Alert
            className="mb-4"
            type="info"
            showIcon
            message={
              <a
                href={`/admin/property/${inspectionTask.PropertyId}`}
                target="_blank"
                rel="noreferrer"
              >
                Mở BĐS #{inspectionTask.PropertyId}
              </a>
            }
          />
        )}
        <Input.TextArea
          value={propertyResult}
          onChange={(event) => setPropertyResult(event.target.value)}
          rows={5}
          maxLength={2000}
          showCount
          placeholder="Ghi rõ kết quả kiểm tra và nội dung cần xử lý..."
        />
      </Modal>
    </div>
  );
}
