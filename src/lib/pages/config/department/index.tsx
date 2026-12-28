"use client";

import { ArrowLeft, BookUser, Building2, ChartBar, FileSearch, IdCard, Info, Lock, Pencil, Plus, RotateCcw, Search, Settings2, ShieldCheck, SquarePen, Users } from "lucide-react";
import { Button, Checkbox, Form, Input, Modal, Select, Switch, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useState } from "react";
import { useAdminContext } from "@/lib/stored";
import departmentApi, { DepartmentRequest, DepartmentResponse } from "@/services/api/departmentApi";
import { NotiBase } from "@/lib/components/shared/NotiBase";
import { globalHandleFailed } from "@/lib/core/utils/ant-func";
import CustomPagination from "@/lib/components/shared/TableBase/CustomPagination";
import { requiredMarkAfter } from "../role/requiredMark";
import "../role/role.css";
import "./department.css";

const modules = [
  { value: 1, icon: Building2, name: "Bất động sản", description: "Quản lý bất động sản, thông tin chi tiết sản phẩm bất động sản" },
  { value: 2, icon: SquarePen, name: "Tin đăng", description: "Quản lý tin đăng, tạo, chỉnh sửa, đẩy tin đăng mua bán/cho thuê" },
  { value: 3, icon: ShieldCheck, name: "Kiểm duyệt", description: "Phê duyệt tin đăng, xác thực thông tin chính chủ và pháp lý" },
  { value: 4, icon: BookUser, name: "Khách hàng", description: "Quản lý dữ liệu CRM, lịch sử và thông tin khách hàng" },
  { value: 5, icon: Users, name: "Tổ chức & Nhân sự", description: "Quản lý cơ cấu phòng ban, hồ sơ nhân viên và phân quyền vai trò người dùng" },
  { value: 6, icon: FileSearch, name: "Quản lý nội dung", description: "Quản lý tin tức thị trường, banner quảng cáo, blog và thông báo" },
  { value: 7, icon: ChartBar, name: "Báo cáo thống kê", description: "Xem biểu đồ doanh thu, hiệu suất nhân viên và báo cáo tổng hợp" },
  { value: 8, icon: Settings2, name: "Cài đặt", description: "Cấu hình hệ thống, danh mục dùng chung và tài khoản" },
];

export default function DepartmentPage() {
  const { branches, managers } = useAdminContext();
  const [search, setSearch] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [moduleSearch, setModuleSearch] = useState("");
  const [departmentSearch, setDepartmentSearch] = useState("");
  const [status, setStatus] = useState<boolean | undefined>(undefined);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewMode, setViewMode] = useState<"list" | "create" | "edit" | "detail">("list");
  const [editing, setEditing] = useState<DepartmentResponse>();
  const [form] = Form.useForm<DepartmentRequest>();
  const { data: result, mutate, isLoading } = departmentApi.useGet(search, status, pageIndex, pageSize);
  const data = result?.data ?? [];
  const total = result?.total ?? 0;

  const applySearch = () => {
    setSearch(searchValue.trim());
    setPageIndex(1);
  };

  const openCreate = () => {
    setEditing(undefined);
    form.resetFields();
    form.setFieldsValue({ Permission: 0, IsActive: true });
    setViewMode("create");
  };

  const openEdit = (record: DepartmentResponse) => {
    setEditing(record);
    form.setFieldsValue(record);
    setViewMode("edit");
  };

  const openDetail = (record: DepartmentResponse) => {
    setEditing(record);
    setViewMode("detail");
  };

  const save = async (values: DepartmentRequest) => {
    try {
      if (editing) {
        await departmentApi.update(editing.Id, values);
        NotiBase("success", "Cập nhật phòng ban thành công");
      } else {
        await departmentApi.add(values);
        NotiBase("success", "Thêm phòng ban thành công");
      }
      setViewMode("list");
      await mutate();
    } catch {
      NotiBase("error", "Không thể lưu phòng ban");
    }
  };

  const remove = async (record: DepartmentResponse) => {
    Modal.confirm({
      title: "Xóa phòng ban?",
      content: `Bạn có chắc muốn xóa phòng ban ${record.Name}?`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        await departmentApi.delete(record.Id);
        NotiBase("success", "Đã xóa phòng ban");
        await mutate();
        setViewMode("list");
      },
    });
  };

  const columns: ColumnsType<DepartmentResponse> = [
    { title: "Mã", dataIndex: "Code", width: 90 },
    { title: "Tên phòng ban", dataIndex: "Name", width: 220, render: (value, record) => <button type="button" className="border-0 bg-transparent p-0 text-left text-[#0a0a0a] hover:text-[#0688f0]" onClick={() => openDetail(record)}>{value}</button> },
    { title: "Người phụ trách", dataIndex: "ManagerName", width: 180, render: (value) => value || "—" },
    // shortcut: phòng ban chỉ lưu tên người phụ trách nên trùng tên sẽ lấy người đầu tiên, cần thì thêm ManagerId.
    { title: "Chức vụ", width: 120, render: (_, record) => managers.find((manager) => manager.Name === record.ManagerName)?.RoleName || "—" },
    { title: "Nhân viên", dataIndex: "NumberOfUsers", width: 100, align: "center" },
    { title: "Module được cấp", width: 130, align: "center", render: (_, record) => `${countPermission(record.Permission)} / 8` },
    { title: "Cập nhật cuối", dataIndex: "CreatedDate", width: 130, render: (value) => value && new Date(value).getFullYear() > 1900 ? new Date(value).toLocaleDateString("vi-VN") : "—" },
    { title: "Tình trạng", dataIndex: "IsActive", width: 100, align: "center", render: (value) => <Switch checked={value} disabled /> },
    { title: "Thao tác", width: 90, align: "center", render: (_, record) => <Button type="text" size="small" className="role-action-button" icon={<Pencil className="size-4" />} onClick={() => openEdit(record)} aria-label={`Sửa ${record.Name}`} /> },
  ];

  const permissionValue = Form.useWatch("Permission", form) ?? 0;

  const visibleModules = modules.filter((module) => module.name.toLowerCase().includes(moduleSearch.trim().toLowerCase()));
  const formTitle = viewMode === "detail" ? "Xem chi tiết" : viewMode === "edit" ? "Cập nhật phòng ban" : "Thêm mới phòng ban";

  const moduleList = (value: number, onToggle?: (bit: number, checked: boolean) => void) => (
    <div className="min-w-0 rounded-lg border border-[#e5e5e5] p-4">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h3 className="m-0 border-l-4 border-[#0688f0] pl-3 text-base">{viewMode === "detail" ? "Danh sách module được cấp:" : "Danh sách tính năng được cấp:"}</h3>
        <Tag className="rounded-lg">{`Đã chọn: ${countPermission(value)} / ${modules.length}`}</Tag>
        <Input
          value={moduleSearch}
          onChange={(event) => setModuleSearch(event.target.value)}
          prefix={<Search className="size-4 text-[#737373]" />}
          placeholder="Tìm tên module..."
          aria-label="Tìm tên module"
          className="h-9 sm:!ml-auto sm:!w-[240px]"
          allowClear
        />
      </div>
      <div className="max-h-[520px] overflow-auto rounded-lg border border-[#e5e5e5]">
        <div className="flex justify-between bg-[#f5f5f5] px-3 py-2 text-sm font-medium">
          <span>Tên menu &amp; Phạm vi</span>
          {onToggle ? (
            <Checkbox
              className="mr-6 flex-row-reverse gap-1"
              checked={modules.every((module) => value & (1 << (module.value - 1)))}
              indeterminate={countPermission(value) > 0 && countPermission(value) < modules.length}
              onChange={(event) => onToggle(modules.reduce((bits, module) => bits | (1 << (module.value - 1)), 0), event.target.checked)}
            >
              Chọn tất cả
            </Checkbox>
          ) : <span>Phân quyền</span>}
        </div>
        {visibleModules.map((module) => (
          <div key={module.value} className={`flex min-h-12 items-center justify-between gap-3 border-t border-[#e5e5e5] px-3 py-2 ${value & (1 << (module.value - 1)) ? "bg-[#eff6ff]" : "odd:bg-[#fafafa]"}`}>
            <div className="flex min-w-0 gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff]">
                <module.icon className="size-4 text-[#525252]" />
              </span>
              <div className="min-w-0">
                <div className="font-medium">{module.name}</div>
                <div className="text-xs text-[#737373]">{module.description}</div>
              </div>
            </div>
            <Checkbox
              className="mr-6"
              aria-label={module.name}
              checked={Boolean(value & (1 << (module.value - 1)))}
              disabled={!onToggle}
              onChange={(event) => onToggle?.(1 << (module.value - 1), event.target.checked)}
            />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="department-page role-page min-h-[calc(var(--app-vh100)-78px)] bg-[#f7f8fa] px-2 py-5 text-[#171717]">
      {viewMode === "list" && (
        <div className="role-list-card bg-white">
          <div className="role-filter-panel mb-5 flex flex-wrap items-center gap-2 rounded-lg border px-4 py-4">
            <label className="department-status relative w-full sm:w-[200px]">
              <span>Trạng thái</span>
              <Select
                aria-label="Trạng thái"
                value={status ?? "all"}
                options={[{ value: "all", label: "Tất cả" }, { value: true, label: "Đang hoạt động" }, { value: false, label: "Ngừng hoạt động" }]}
                onChange={(value) => {
                  setStatus(value === "all" ? undefined : Boolean(value));
                  setPageIndex(1);
                }}
                className="h-10 w-full"
              />
            </label>
            <Input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              onPressEnter={applySearch}
              prefix={<Search className="size-4 text-[#737373]" />}
              placeholder="Tìm kiếm phòng ban"
              aria-label="Tìm kiếm phòng ban"
              className="h-10 w-full sm:max-w-[350px]"
              allowClear
            />
            <div className="ml-auto flex items-center gap-2">
              <Button type="primary" icon={<Search className="size-4" />} onClick={applySearch} className="h-10 rounded-[10px] text-base">
                Tìm kiếm
              </Button>
              <Button
                aria-label="Đặt lại bộ lọc"
                icon={<RotateCcw className="size-4" />}
                className="role-reset-button h-10 w-10 rounded-[10px]"
                onClick={() => {
                  setSearchValue("");
                  setSearch("");
                  setStatus(undefined);
                  setPageIndex(1);
                }}
              />
            </div>
          </div>
          <div className="mb-[19px] flex flex-wrap items-center justify-between gap-3">
            <h1 className="m-0 text-2xl font-bold">DANH SÁCH PHÒNG BAN</h1>
            <Button type="primary" icon={<Plus className="size-4" />} onClick={openCreate} className="h-10 rounded-[10px] px-4 text-base">
              Thêm phòng ban
            </Button>
          </div>
          <Table<DepartmentResponse>
            className="role-table"
            rowKey="Id"
            columns={columns}
            dataSource={data}
            loading={isLoading}
            pagination={false}
            size="small"
            scroll={{ x: 1160 }}
          />
          <div className="news-pagination">
          <CustomPagination
            total={total}
            currentPage={pageIndex}
            pageSize={pageSize}
            onPageChange={(page, size) => {
              setPageIndex(page);
              setPageSize(size);
            }}
          />
          </div>
        </div>
      )}

      {viewMode !== "list" && (
        <div>
          <div className="mb-3 px-1">
            <div className="mb-1 text-sm text-[#737373]">
              Phòng ban <span className="px-2">/</span> {formTitle}
            </div>
            <button type="button" className="flex items-center gap-2 border-0 bg-transparent p-0 text-2xl font-semibold" onClick={() => setViewMode("list")}>
              <ArrowLeft className="size-5" />
              {formTitle}
            </button>
          </div>
          <div className="rounded-xl bg-white p-4">
          {viewMode === "detail" && editing ? (
            <>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(260px,420px)_minmax(0,1fr)]">
                <div className="rounded-lg border border-[#dfe3ea] p-4">
                  <h3 className="mb-4 border-l-4 border-[#0688f0] pl-3 text-base">Phòng ban</h3>
                  <Input
                    value={departmentSearch}
                    onChange={(event) => setDepartmentSearch(event.target.value)}
                    prefix={<Search className="size-4 text-[#737373]" />}
                    placeholder="Tìm kiếm phòng ban"
                    aria-label="Tìm kiếm phòng ban"
                    className="mb-3"
                    allowClear
                  />
                  <div className="space-y-2">
                    {data.filter((record) => record.Name.toLowerCase().includes(departmentSearch.trim().toLowerCase())).map((record) => (
                      <button
                        key={record.Id}
                        type="button"
                        onClick={() => setEditing(record)}
                        className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left ${record.Id === editing.Id ? "border-[#0688f0] bg-[#eef6ff]" : "border-transparent"}`}
                      >
                        <span>{record.Name}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-[#737373]"><IdCard className="size-3" aria-hidden="true" />{countPermission(record.Permission)}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {moduleList(editing.Permission)}
              </div>
              <div className="mt-4 flex justify-end border-t border-[#edf0f4] pt-4">
                <Button color="primary" variant="outlined" onClick={() => openEdit(editing)}>Chỉnh sửa</Button>
              </div>
            </>
          ) : (
            <Form<DepartmentRequest>
              className="department-form"
              form={form}
              layout="vertical"
              requiredMark={requiredMarkAfter}
              onFinish={save}
              onFinishFailed={globalHandleFailed(form)}
              initialValues={{ Permission: 0, IsActive: true }}
            >
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(260px,420px)_minmax(0,1fr)]">
                <div className="rounded-lg border border-[#dfe3ea] p-4">
                  <h3 className="mb-4 border-l-4 border-[#0688f0] pl-3 text-base">Thông tin chung:</h3>
                  <Form.Item name="Code" label="Mã phòng ban" required>
                    <Input
                      disabled
                      placeholder={editing?.Code ?? "Mã tự động sinh (VD: PB01)"}
                      suffix={<Lock className="size-4 text-[#a1a1aa]" aria-hidden="true" />}
                    />
                  </Form.Item>
                  <Form.Item name="Name" label="Tên phòng ban" rules={[{ required: true, message: "Vui lòng nhập tên" }, { max: 100 }]}>
                    <Input placeholder="Nhập tên phòng ban (VD: Phòng Kinh doanh)" />
                  </Form.Item>
                  <Form.Item name="BranchId" label="Chi nhánh" rules={[{ required: true, message: "Vui lòng chọn chi nhánh" }]}>
                    <Select allowClear placeholder="Chọn chi nhánh trực thuộc" options={branches.map((branch) => ({ value: branch.Id, label: branch.Name }))} />
                  </Form.Item>
                  <Form.Item name="ManagerName" label="Trưởng phòng">
                    <Select allowClear showSearch optionFilterProp="label" placeholder="Chưa chỉ định trưởng phòng" options={managers.map((manager) => ({ value: manager.Name, label: manager.Name }))} />
                  </Form.Item>
                  <Form.Item name="Description" label="Mô tả" rules={[{ required: true, whitespace: true, message: "Vui lòng nhập mô tả" }]}>
                    <Input.TextArea maxLength={2000} showCount={{ formatter: ({ count }) => `${count}/2000 kí tự` }} rows={5} placeholder="Nhập chức năng, nhiệm vụ chính của phòng ban..." />
                  </Form.Item>
                  <Form.Item name="IsActive" label="Tình trạng" valuePropName="checked" className="department-switch">
                    <Switch checkedChildren="Hoạt động" unCheckedChildren="Ngừng" />
                  </Form.Item>
                </div>

                <Form.Item name="Permission" hidden><Input /></Form.Item>
                {moduleList(permissionValue, (bit, checked) => form.setFieldValue("Permission", checked ? permissionValue | bit : permissionValue & ~bit))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#edf0f4] pt-4">
                <span className="mr-auto flex items-center gap-2 text-sm text-[#737373]">
                  <Info className="size-4 shrink-0 text-[#0688f0]" />
                  <span>Phân quyền chức năng chi tiết (Xem, Thêm, Sửa, Xóa,...) được cấu hình tại mục <a href="/admin/config/role">Vai trò &amp; Phân quyền</a>.</span>
                </span>
                {editing && <Button danger onClick={() => remove(editing)}>Xóa</Button>}
                <Button onClick={() => setViewMode("list")}>Hủy</Button>
                <Button type="primary" onClick={() => form.submit()}>{editing ? "Lưu thay đổi" : "Lưu thông tin"}</Button>
              </div>
            </Form>
          )}
          </div>
        </div>
      )}
    </div>
  );
}

function countPermission(permission: number) {
  let count = 0;
  for (let bit = 0; bit < 8; bit += 1) {
    if (permission & (1 << bit)) count += 1;
  }
  return count;
}
