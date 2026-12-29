import { InputNumber as LucideInputNumber } from "@/lib/components/antd-lucide";
import { DatePicker as LucideDatePicker, TimePicker as LucideTimePicker } from "@/lib/components/antd-lucide";
import { Col, Form, FormInstance, Input, Radio, Row, Select, Space } from "antd";
import { Clock3 } from "lucide-react";

import { DistrictSelect } from "@/lib/components/shared/MySelect/Address/DistrictSelect";
import { LocationSelect } from "@/lib/components/shared/MySelect/LocationSelect";
import { ManagerSelect } from "@/lib/components/shared/MySelect/UserAdmin/ManagerSelect";
import { RoleSelect } from "@/lib/components/shared/MySelect/RoleSelect";
import { SimSelect } from "@/lib/components/shared/MySelect/SimSelect";
import { TransTypeSelect } from "@/lib/components/shared/MySelect/Property/TransTypeSelect";
import { WeekendSelect } from "@/lib/components/shared/MySelect/UserAdmin/WeekendSelect";
import { BranchSelect } from "@/lib/components/shared/MySelect/BranchSelect";
import CommissionSelect from "@/lib/components/shared/MySelect/CommissionSelect";
import PriceAutoComplete from "@/lib/components/shared/PriceAutoComplete";
import { appConst } from "@/lib/core/configs/appConst";
import { DEFAULT_WORK_TIME } from "@/lib/core/utils/work-time";
import type { IWorkTime } from "@/lib/interfaces/base/IBase";
import { useAdminContext } from "@/lib/stored";
import { ETransType } from "@/lib/core/enum";
import departmentApi from "@/services/api/departmentApi";
import { BrokerFields } from "./BrokerFields";
import { JOB_RENT, JOB_SALE, jobsOf } from "./broker";

// Cùng mặc định với các form khác: 1 = Thành phố Hồ Chí Minh.
const HCM_PROVINCE_ID = 1;

type Props = {
  form: FormInstance;
  isCreatePage?: boolean;
  /** Hồ sơ cũ thiếu công việc, lương, du lịch vẫn phải lưu được. */
  isEdit?: boolean;
  workTime?: IWorkTime;
};

const colResponsive = {
  xl: 8,
  lg: 8,
  md: 12,
  xs: 24,
};

const timeFormat = appConst.TIME_FORMAT;
const jobOptions = [JOB_SALE, JOB_RENT, "Kinh doanh", "Pháp lý", "Lập trình viên", "Viết content", "Marketing", "Đào tạo", "Thủ quỹ"]
  .map((name) => ({ value: name, label: name }));
// API lưu Position là một chuỗi, nên ghép các mục đã chọn bằng dấu phẩy.
const positionProps = {
  getValueProps: (value?: string) => ({ value: value ? value.split(", ") : [] }),
  normalize: (values: string[]) => values.join(", "),
};
// API giữ giá trị cũ khi nhận null, nên bỏ chọn phải gửi chuỗi rỗng.
const departmentProps = {
  getValueProps: (value?: string) => ({ value: value || undefined }),
  normalize: (value?: string) => value ?? "",
};
const UserAccessForm = ({ form, isCreatePage = false, isEdit = false, workTime = DEFAULT_WORK_TIME }: Props) => {
  const accessColResponsive = isCreatePage
    ? { xl: 6, lg: 12, xs: 12 }
    : colResponsive;
  const roleWatch = Form.useWatch("RoleId", form);
  const { roles } = useAdminContext();
  const { data: departments, isLoading: loadingDepartments } = departmentApi.useGet("", true, 1, 1000);
  const selectedRole = roles.find((role) => role.Id === Number(roleWatch));
  // Cùng luật với tblRole.RequiresPracticeCertificate ở API: trợ lý kinh doanh không cần chứng chỉ.
  const roleName = selectedRole?.Name?.trim().toLocaleLowerCase("vi") ?? "";
  const isSales = (roleName.includes("kinh doanh") && !roleName.startsWith("trợ lý"))
    || selectedRole?.Code?.toUpperCase() === "NVKD";
  const transTypesWatch: number[] = Form.useWatch(
    ["UserAccess", "TransTypes"],
    form
  );

  const position: string | undefined = Form.useWatch("Position", form);
  const broker = jobsOf(position);

  const hiddenAdminRole =
    Number(roleWatch) === 1 ? (
      <Form.Item
        label="Chức vụ"
        name="RoleId"
        rules={[{ required: true, message: "Vui lòng chọn chức vụ" }]}
        hidden
      >
        <Input />
      </Form.Item>
    ) : (
      <Col {...accessColResponsive}>
        <Form.Item
          label="Chức vụ"
          name="RoleId"
          rules={[{ required: true, message: "Vui lòng chọn chức vụ" }]}
        >
          <RoleSelect placeholder={isCreatePage ? "Chọn" : undefined} />
        </Form.Item>
      </Col>
    );

  const departmentItem = (
    <Form.Item label="Phòng ban" name="Department" {...departmentProps}>
      <Select
        placeholder="Chọn phòng ban"
        allowClear
        showSearch
        loading={loadingDepartments}
        options={departments?.data.map(({ Name }) => ({ value: Name, label: Name }))}
      />
    </Form.Item>
  );

  if (isCreatePage) {
    return (
      <>
        <Row gutter={[12, 0]} className="employee-create-access">
          <Col xl={6} lg={12} xs={24}>
            <Form.Item
              label="Chi nhánh"
              name="BranchId"
              rules={[{ required: true, message: "Vui lòng chọn chi nhánh" }]}
            >
              <BranchSelect placeholder="Chọn" />
            </Form.Item>
          </Col>
          {hiddenAdminRole}
          <Col xl={6} lg={12} xs={24}>
            {departmentItem}
          </Col>
          <Col xl={6} lg={12} xs={24}>
            <Form.Item
              label="Quản lý bởi"
              name="ManagedBy"
              rules={[{ required: true, message: "Vui lòng chọn quản lý" }]}
            >
              <ManagerSelect placeholder="Chọn" />
            </Form.Item>
          </Col>
          <Col xl={6} lg={12} xs={24}>
            <Form.Item
              label="Công việc phụ trách"
              name="Position"
              rules={[
                {
                  required: !isEdit,
                  whitespace: true,
                  message: "Vui lòng chọn công việc phụ trách",
                },
              ]}
              {...positionProps}
            >
              <Select mode="multiple" maxTagCount="responsive" placeholder="Chọn" options={jobOptions} />
            </Form.Item>
          </Col>
          {isSales && (
            <Col xl={6} lg={12} xs={24}>
              <Form.Item
                label="Mã chứng chỉ hành nghề"
                name="PracticeCertificateCode"
                rules={[
                  { required: true, whitespace: true, message: "Vui lòng nhập mã chứng chỉ hành nghề cho nhân viên kinh doanh" },
                  { max: 100, message: "Mã chứng chỉ tối đa 100 ký tự" },
                ]}
              >
                <Input maxLength={100} placeholder="Nhập" />
              </Form.Item>
            </Col>
          )}
          {(broker.sale || broker.rent) && (
            <Col span={24}>
              <BrokerFields form={form} {...broker} />
            </Col>
          )}
          <Col xl={6} lg={12} xs={24}>
            <Form.Item
              label="Lương cơ bản"
              name="Salary"
              rules={[{ required: !isEdit, message: "Vui lòng nhập lương cơ bản" }]}
            >
              <PriceAutoComplete placeholder="0" />
            </Form.Item>
          </Col>
          <Col xl={6} lg={12} xs={24}>
            <Form.Item
              label="Hoa hồng"
              name="Commission"
              rules={[{ required: true, message: "Vui lòng chọn hoa hồng" }]}
            >
              <CommissionSelect placeholder="Chọn" />
            </Form.Item>
          </Col>
          <Col xl={6} lg={12} xs={24}>
            <Form.Item
              label="Bảo hiểm"
              name="Insurrance"
              rules={[{ required: true, message: "Vui lòng chọn bảo hiểm" }]}
            >
              <Radio.Group>
                <Radio value>Có</Radio>
                <Radio value={false}>Không</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
          <Col xl={6} lg={12} xs={24}>
            <Form.Item
              label="Du lịch"
              name="TravelBenefit"
              rules={[{ required: !isEdit, message: "Vui lòng chọn chế độ du lịch" }]}
            >
              <Radio.Group>
                <Radio value>Có</Radio>
                <Radio value={false}>Không</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
          {position && !broker.sale && !broker.rent && (
            <Col xl={6} lg={12} xs={24}>
              <Form.Item
                label="Loại giao dịch"
                name={["UserAccess", "TransTypes"]}
                rules={[{ required: true, message: "Vui lòng chọn loại giao dịch" }]}
              >
                <TransTypeSelect mode="multiple" />
              </Form.Item>
            </Col>
          )}
        </Row>
        <div className="employee-create-work-time">
          <strong>Thời gian làm việc cố định:</strong>
          <div>
            <b>
              <Clock3 size={16} aria-hidden="true" />
              Thứ 2 đến Thứ 6
            </b>
            <span>Buổi sáng: <em>{workTime.MorningFrom} - {workTime.MorningTo}</em></span>
            <span>Buổi chiều: <em>{workTime.AfternoonFrom} - {workTime.AfternoonTo}</em></span>
          </div>
          <div>
            <b>
              <Clock3 size={16} aria-hidden="true" />
              Thứ 7
            </b>
            <span>Buổi sáng: <em>{workTime.SaturdayFrom} - {workTime.SaturdayTo}</em></span>
          </div>
        </div>
      </>
    );
  }

  const isBroker = broker.sale || broker.rent;

  return (
    <Row gutter={12}>
      <Col {...colResponsive} xs={12}>
        <Form.Item
          label="Chi nhánh"
          name="BranchId"
          rules={[{ required: true }]}
        >
          <BranchSelect />
        </Form.Item>
      </Col>
      {hiddenAdminRole}
      <Col {...colResponsive} xs={24}>
        {departmentItem}
      </Col>
      <Col {...colResponsive} xs={24}>
        <Form.Item
          label="Mã chứng chỉ hành nghề"
          name="PracticeCertificateCode"
          dependencies={["RoleId"]}
          rules={[
            { required: Boolean(isSales), whitespace: true, message: "Vui lòng nhập mã chứng chỉ hành nghề cho nhân viên kinh doanh" },
            { max: 100, message: "Mã chứng chỉ tối đa 100 ký tự" },
          ]}
        >
          <Input maxLength={100} />
        </Form.Item>
      </Col>
      <Col {...colResponsive} xs={12}>
        <Form.Item
          label="Quản lý bởi"
          name="ManagedBy"
          rules={[{ required: true, message: "Vui lòng chọn quản lý" }]}
        >
          <ManagerSelect />
        </Form.Item>
      </Col>
      <Col {...colResponsive} xs={12}>
        <Form.Item
          label="Hoa hồng"
          name="Commission"
          rules={[{ required: true, message: "Vui lòng nhập hoa hồng" }]}
        >
          <CommissionSelect />
          {/* <LucideInputNumber style={{ width: '100%' }} /> */}
        </Form.Item>
      </Col>
      {!isCreatePage && (
      <Col {...colResponsive} xs={12}>
        <Form.Item label="SĐT Cty cấp" name="SimId">
          <SimSelect />
        </Form.Item>
      </Col>
      )}
      <Col {...colResponsive} xs={12}>
        <Form.Item label={isCreatePage ? "Lương cơ bản" : "Lương"} name="Salary" rules={[{ required: isCreatePage, message: "Vui lòng nhập lương cơ bản" }]}>
          <PriceAutoComplete />
        </Form.Item>
      </Col>

      {!isCreatePage && (
      <Col {...colResponsive} xs={12}>
        <Form.Item
          label="Ngày vào làm"
          name={["UserAccess", "DateStart"]}
          rules={[{ required: true, message: "Vui lòng chọn ngày" }]}
        >
          <LucideDatePicker format={["DD/MM/YYYY", "DD/MM/YY"]} />
        </Form.Item>
      </Col>
      )}
      <Col {...colResponsive} xs={12}>
        <Form.Item label="Giờ làm việc" required style={{ marginBottom: 0 }}>
          <Space>
            <Form.Item name={["UserAccess", "TimeFrom"]}>
              <LucideTimePicker showNow={false} format={timeFormat} />
            </Form.Item>
            <Form.Item name={["UserAccess", "TimeTo"]}>
              <LucideTimePicker showNow={false} format={timeFormat} />
            </Form.Item>
          </Space>
        </Form.Item>
      </Col>
      <Col {...colResponsive} xs={12}>
        <Form.Item label="Cuối tuần" name={["UserAccess", "WorkWeekend"]}>
          <WeekendSelect mode="multiple" />
        </Form.Item>
      </Col>
      <Col {...colResponsive} xs={24}>
        <Form.Item label="Công việc phụ trách" name="Position" {...positionProps}>
          <Select mode="multiple" options={jobOptions} />
        </Form.Item>
      </Col>
      {!isBroker && (
      <Col {...colResponsive}>
        <Form.Item
          label="Loại giao dịch"
          name={["UserAccess", "TransTypes"]}
          rules={[{ required: true, message: "Vui lòng chọn loại giao dịch" }]}
        >
          <TransTypeSelect mode="multiple" />
        </Form.Item>
      </Col>
      )}
      <Col {...colResponsive}>
        <Form.Item
          label="Vị trí"
          name={["UserAccess", "Locations"]}
        >
          <LocationSelect mode="multiple" />
        </Form.Item>
      </Col>

      {!isBroker && transTypesWatch?.includes(ETransType.sell) && (
        <>
          <Col {...colResponsive}>
            <Form.Item
              label="Quận Mua bán"
              name={["UserAccess", "DistrictIds"]}
              rules={[{ required: true, message: "Vui lòng chọn quận" }]}
            >
              <DistrictSelect mode="multiple" parentVal={HCM_PROVINCE_ID} />
            </Form.Item>
          </Col>
          <Col {...colResponsive}>
            <Form.Item
              label="Khung giá bán (tỷ)"
              style={{ marginBottom: 0 }}
              required
            >
              <Space>
                <Form.Item
                  name={["UserAccess", "PriceFrm"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập giá bán (từ)" },
                  ]}
                >
                  <LucideInputNumber />
                </Form.Item>
                <Form.Item
                  name={["UserAccess", "PriceTo"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập giá bán (đến)" },
                  ]}
                >
                  <LucideInputNumber />
                </Form.Item>
              </Space>
            </Form.Item>
          </Col>
        </>
      )}
      {!isBroker && transTypesWatch?.includes(ETransType.rent) && (
        <>
          <Col {...colResponsive}>
            <Form.Item
              label="Quận Cho thuê"
              name={["UserAccess", "DistrictRentIds"]}
              rules={[{ required: true, message: "Vui lòng chọn quận" }]}
            >
              <DistrictSelect mode="multiple" parentVal={HCM_PROVINCE_ID} />
            </Form.Item>
          </Col>

          <Col {...colResponsive}>
            <Form.Item
              label="Khung giá thuê (triệu)"
              style={{ marginBottom: 0 }}
              required
            >
              <Space>
                <Form.Item
                  name={["UserAccess", "PriceRentFrm"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập giá thuê (từ)" },
                  ]}
                >
                  <LucideInputNumber />
                </Form.Item>
                <Form.Item
                  name={["UserAccess", "PriceRentTo"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập giá thuê (đến)" },
                  ]}
                >
                  <LucideInputNumber />
                </Form.Item>
              </Space>
            </Form.Item>
          </Col>
        </>
      )}
      {isBroker && (
        <Col span={24}>
          <BrokerFields form={form} {...broker} stacked />
        </Col>
      )}
    </Row>
  );
};

export default UserAccessForm;
