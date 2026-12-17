import { Col, Form, FormInstance, Input, Row, Switch, Typography, message } from "antd";
import { useEffect, useState } from "react";

import { DistrictSelect } from "@/lib/components/shared/MySelect/Address/DistrictSelect";
import { ProvinceSelect } from "@/lib/components/shared/MySelect/Address/ProvinceSelect";
import { StreetSelect } from "@/lib/components/shared/MySelect/Address/StreetSelect";
import { WardSelect } from "@/lib/components/shared/MySelect/Address/WardSelect";
import { globalHandleFailed } from "@/lib/core/utils/ant-func";
import { IBranchFormValues } from "@/services/api/branch/IBranch";
import wardApi from "@/services/api/wardApi";

type Props = {
  form: FormInstance<IBranchFormValues>;
  model?: IBranchFormValues;
  isEditing?: boolean;
  onSubmit: (data: IBranchFormValues) => void;
};

const BranchForm = ({ form, model, isEditing = false, onSubmit }: Props) => {
  const provinceVal = Form.useWatch("ProvinceId", form);
  const districtVal = Form.useWatch("DistrictId", form);
  const wardVal = Form.useWatch("WardId", form);
  const [isOldAddress, setIsOldAddress] = useState(isEditing);

  useEffect(() => {
    setIsOldAddress(isEditing);
  }, [isEditing]);

  useEffect(() => {
    if (!wardVal || isOldAddress) return;

    let active = true;
    const resolveDistrict = async () => {
      try {
        const result = await wardApi.getById(Number(wardVal));
        if (!result.data?.DistrictId) {
          throw new Error("Không xác định được quận/huyện của phường/xã đã chọn.");
        }
        if (active) form.setFieldValue("DistrictId", result.data.DistrictId);
      } catch (error) {
        if (active) {
          message.error(
            error instanceof Error
              ? error.message
              : "Không thể tải thông tin quận/huyện của phường/xã."
          );
        }
      }
    };

    resolveDistrict();
    return () => {
      active = false;
    };
  }, [form, isOldAddress, wardVal]);

  return (
    <Form
      name="branch-form"
      className="branch-form"
      initialValues={model}
      onFinish={onSubmit}
      onFinishFailed={globalHandleFailed(form)}
      onValuesChange={(changed) => {
        if ("ProvinceId" in changed) {
          form.setFieldsValue({
            DistrictId: undefined,
            WardId: undefined,
            StreetId: undefined,
          });
        } else if ("DistrictId" in changed) {
          form.setFieldsValue({ WardId: undefined, StreetId: undefined });
        } else if ("WardId" in changed) {
          form.setFieldValue("StreetId", undefined);
        }
      }}
      autoComplete="off"
      form={form}
      layout="vertical"
    >
      <Form.Item name="Id" hidden>
        <Input />
      </Form.Item>
      {!isOldAddress && (
        <Form.Item
          name="DistrictId"
          hidden
          rules={[
            { required: true, message: "Vui lòng chọn phường/xã hợp lệ" },
          ]}
        >
          <Input />
        </Form.Item>
      )}

      <Row gutter={[{ xs: 16, md: 48 }, 0]}>
        <Col xs={24} md={12}>
          <Form.Item
            label="Mã chi nhánh"
            name="Code"
            rules={[{ required: true, message: "Vui lòng nhập mã chi nhánh" }]}
          >
            <Input disabled={model !== undefined} placeholder="Nhập mã chi nhánh" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            label="Tên chi nhánh"
            name="Name"
            rules={[{ required: true, message: "Vui lòng nhập tên chi nhánh" }]}
          >
            <Input placeholder="Nhập tên chi nhánh" />
          </Form.Item>
        </Col>
      </Row>

      <section className="branch-form-section">
        <Typography.Title level={5}>Địa chỉ</Typography.Title>
        <div className="branch-form-legacy-toggle">
          <Switch
            checked={isOldAddress}
            onChange={(checked) => {
              setIsOldAddress(checked);
              form.setFieldsValue({
                DistrictId: undefined,
                WardId: undefined,
                StreetId: undefined,
              });
            }}
          />
          <span>Nhập từ địa chỉ trước sáp nhập</span>
        </div>
        <Row gutter={[{ xs: 16, md: 48 }, 0]}>
          <Col xs={24} md={12}>
            <Form.Item
              label="Tỉnh/Thành"
              name="ProvinceId"
              rules={[{ required: true, message: "Vui lòng chọn tỉnh/thành" }]}
            >
              <ProvinceSelect placeholder="Chọn" />
            </Form.Item>
          </Col>
          {isOldAddress && (
            <Col xs={24} md={12}>
              <Form.Item
                label="Quận/Huyện"
                name="DistrictId"
                rules={[{ required: true, message: "Vui lòng chọn quận/huyện" }]}
              >
                <DistrictSelect parentVal={provinceVal} />
              </Form.Item>
            </Col>
          )}
          <Col xs={24} md={12}>
            <Form.Item
              label="Phường/Xã"
              name="WardId"
              rules={[{ required: true, message: "Vui lòng chọn phường/xã" }]}
            >
              <WardSelect
                parentVal={isOldAddress ? districtVal : provinceVal}
                isNew={!isOldAddress}
                disabled={isOldAddress ? !districtVal : !provinceVal}
                placeholder="Chọn"
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              label="Đường"
              name="StreetId"
              rules={[{ required: true, message: "Vui lòng chọn đường" }]}
            >
              <StreetSelect
                parentVal={isOldAddress ? districtVal : provinceVal}
                isNew={!isOldAddress}
                disabled={isOldAddress ? !districtVal : !provinceVal}
                placeholder="Nhập tên đường"
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              label="Số nhà"
              name="AddressNumber"
              rules={[{ required: true, message: "Vui lòng nhập số nhà" }]}
            >
              <Input placeholder="Nhập số nhà" />
            </Form.Item>
          </Col>
        </Row>
      </section>

      <section className="branch-form-section">
        <Typography.Title level={5}>Người liên hệ</Typography.Title>
        <Row gutter={[{ xs: 16, md: 48 }, 0]}>
          <Col xs={24} md={12}>
            <Form.Item
              label="Người liên hệ"
              name="ContactName"
              rules={[{ required: true, message: "Vui lòng nhập người liên hệ" }]}
            >
              <Input placeholder="Nhập tên người liên hệ" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              label="SĐT liên hệ"
              name="ContactPhone"
              rules={[{ required: true, message: "Vui lòng nhập số điện thoại" }]}
            >
              <Input placeholder="Nhập số điện thoại" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Email" name="ContactEmail">
              <Input placeholder="Nhập email" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Chức vụ người phụ trách" name="ContactPosition">
              <Input placeholder="Nhập chức vụ" maxLength={200} />
            </Form.Item>
          </Col>
        </Row>
      </section>
    </Form>
  );
};

export default BranchForm;
