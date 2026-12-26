import { InputNumber as LucideInputNumber } from "@/lib/components/antd-lucide";
import {
  Checkbox,
  Col,
  Form,
  FormInstance,
  Input,
  Row,
  Tabs,
  TabsProps,
} from "antd";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

import districtApi from "@/services/api/districtApi";

import { MultiplePhoneNumber } from "@/lib/components/shared/MyFormItem/MultiplePhoneNumber";
import { CustomerTypeSelect } from "@/lib/components/shared/MySelect/Customer/CustomerTypeSelect";
import { ProvinceSelect } from "@/lib/components/shared/MySelect/Address/ProvinceSelect";
import { UserAdminSelect } from "@/lib/components/shared/MySelect/UserAdmin/UserAdminSelect";
import { ICustomerResponse } from "@/services/api/customer/ICustomer";
import RequirementCard from "../requirement";

type Props = {
  form: FormInstance;
  model?: ICustomerResponse;
};

const CustomerInfo = ({ form, model }: Props) => {
  const searchParams = useSearchParams();
  const transType = searchParams?.get("TransType");
  const { data: session } = useSession();
  const typeWatch = Form.useWatch("Req_Type") || [];

  useEffect(() => {
    if (model) {
      form.setFieldsValue({
        ...model,
      });

      const reqType: number[] = [];
      if (model.BuyingRequirement) {
        reqType.push(1);
      }
      if (model.RentingRequirement) {
        reqType.push(2);
      }
      if (reqType.length > 0) form.setFieldValue("Req_Type", reqType);

      // Tỉnh không được lưu theo khách hàng: suy ra từ quận đã chọn để ô không trống khi sửa.
      const districtId =
        model.BuyingRequirement?.Districts?.[0] ??
        model.RentingRequirement?.Districts?.[0];
      if (districtId) {
        void districtApi.getById(districtId).then(({ data }) => {
          if (form.getFieldValue("Id") === model.Id && !form.getFieldValue("ProvinceId"))
            form.setFieldValue("ProvinceId", data?.ProvinceId);
        });
      }
    }
  }, [form, model]);

  const [active, setActive] = useState<string>();
  const onChange = (key: string) => {
    setActive(key);
  };
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: "Tìm mua",
      children: (
        <RequirementCard
          title="Nhu cầu tìm mua"
          form={form}
          itemName="BuyingRequirement"
        />
      ),
      disabled: !typeWatch?.includes(1),
    },
    {
      key: "2",
      label: "Tìm thuê",
      children: (
        <RequirementCard
          title="Nhu cầu tìm thuê"
          form={form}
          itemName="RentingRequirement"
        />
      ),
      disabled: !typeWatch?.includes(2),
    },
  ];

  useEffect(() => {
    setActive(transType?.toString());
  }, [transType]);

  return (
    <Row gutter={[24, 24]}>
      <Form.Item name="Id" hidden>
        <LucideInputNumber />
      </Form.Item>
      <Col xs={24} sm={12}>
        <Form.Item
          label="Tỉnh/TP"
          name="ProvinceId"
          rules={[{ required: !model }]}
        >
          <ProvinceSelect
            placeholder="Chọn"
            allowClear={false}
            onChange={(val) => {
              form.resetFields([["BuyingRequirement", "Districts"]]);
              form.resetFields([["BuyingRequirement", "Wards"]]);
              form.resetFields([["RentingRequirement", "Districts"]]);
              form.resetFields([["RentingRequirement", "Wards"]]);
            }}
          />
        </Form.Item>
      </Col>
      <Col xs={24} sm={12}>
        <Form.Item
          label="Nhận diện khách hàng"
          name="Type"
          rules={[{ required: true }]}
        >
          <CustomerTypeSelect />
        </Form.Item>
      </Col>
      <Col xs={24} sm={12}>
        <Form.Item label="Họ và tên" name="Name" rules={[{ required: true }]}>
          <Input placeholder="Nhập" />
        </Form.Item>
      </Col>
      <Col xs={24} sm={12}>
        <MultiplePhoneNumber
          required
          name="Phone"
          label="Số điện thoại"
          placeholder="Nhập"
        />
      </Col>

      <Col xs={24} sm={12} className="customer-demand-field">
        <Form.Item label="Nhu cầu" name="Req_Type" rules={[{ required: true }]}>
          <Checkbox.Group
            onChange={(values) => {
              if (values.length > 0) {
                setActive(values[0].toString());
              } else setActive(undefined);
            }}
            options={[
              {
                label: "Tìm mua",
                value: 1,
              },
              {
                label: "Tìm thuê",
                value: 2,
              },
            ]}
          />
        </Form.Item>
      </Col>
      {/* <Col xs={12} xl={12}>
        <Form.Item
          label="Chia sẻ"
          name="IsShared"
          valuePropName="checked"
          tooltip="Tất cả nhân viên sẽ xem được khách hàng của bạn"
        >
          <Switch />
        </Form.Item>
      </Col> */}
      {/* Figma: hộp thêm mới không có ô này; phân nhân sự sau khi tạo. */}
      {model && session?.user.Id === model.CreatedById && (
        <Col xs={24} className="customer-access-field">
          <Form.Item
            label="Nhân sự chăm sóc"
            name="ViewableUserAdminIds"
            tooltip="Nhân viên được chọn sẽ xem được khách hàng của bạn"
          >
            <UserAdminSelect exceptCurrentUser mode="multiple" />
          </Form.Item>
        </Col>
      )}

      <Col span={24}>
        <Tabs
          activeKey={active}
          items={typeWatch.length > 0 ? items : []}
          onChange={onChange}
        />
      </Col>
    </Row>
  );
};

export default CustomerInfo;
