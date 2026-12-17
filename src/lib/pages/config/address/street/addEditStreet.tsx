import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import { Col, Form, Input, Row, Select, type UploadFile } from "antd";
import { useEffect, useState } from "react";
import { mutate } from "swr";
import AppUpload from "@/lib/components/shared/components/app-upload";
import { DistrictSelect } from "@/lib/components/shared/MySelect/Address/DistrictSelect";
import { ProvinceSelect } from "@/lib/components/shared/MySelect/Address/ProvinceSelect";
import { ETableName } from "@/lib/core/enum";
import { globalHandleFailed } from "@/lib/core/utils/ant-func";
import type {
  IStreetRequest,
  IStreetResponse,
} from "@/lib/interfaces/ConfigAddress/IConfigAddress";
import type { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import imagesApi from "@/services/api/imagesApi";
import { fileServices } from "@/services/api/services/fileServices";
import streetApi from "@/services/api/streetApi";

type Props = {
  provinceId: number;
  districtId: number;
  isModalOpen: boolean;
  model?: IStreetResponse;
  handleCancel: () => void;
};

const AddEditStreet = ({
  districtId,
  provinceId,
  isModalOpen,
  model,
  handleCancel,
}: Props) => {
  const title = model != null && model?.Id > 0 ? model.Name : "Thêm đường mới";
  const [form] = Form.useForm<IStreetRequest>();
  const [confirmLoading, setConfirmLoading] = useState(false);

  const onFinish = async (item: IStreetRequest) => {
    console.log("Success:", item);
    try {
      setConfirmLoading(true);
      if (item.Images) {
        const res = fileServices.processFiles(item.Images as UploadFile[]);
        item.Images = res.toString();
      }
      if (item.Id > 0) {
        await streetApi.update(item);
      } else {
        await streetApi.add(item);
        form.resetFields();
      }
      mutate(streetApi.mutateKey);
    } finally {
      setConfirmLoading(false);
      handleCancel();
    }
  };

  useEffect(() => {
    if (model)
      form.setFieldsValue({
        ...model,
        Images: fileServices.mapFromString(model.Images),
      });
  }, [districtId, form, model]);
  return (
    <LucideModal
      title={title}
      maskClosable={false}
      open={isModalOpen}
      confirmLoading={confirmLoading}
      width={600}
      onCancel={() => {
        form.resetFields();
        handleCancel();
      }}
      onOk={() => form.submit()}
      okText="Lưu"
      cancelText="Đóng"
    >
      <Form
        name="basic"
        // initialValues={model}
        onFinish={onFinish}
        onFinishFailed={globalHandleFailed(form)}
        autoComplete="off"
        form={form}
        layout="vertical"
        style={{ padding: 10 }}
        initialValues={{ DistrictId: districtId }}
      >
        <Form.Item name="Id" hidden>
          <Input />
        </Form.Item>
        <Row gutter={12}>
          <Col span={24}>
            <Form.Item
              name="ProvinceId"
              label="Tỉnh / Thành"
              initialValue={provinceId}
            >
              <ProvinceSelect disabled />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="DistrictId"
              label="Quận"
              rules={[{ required: true, message: "Vui lòng quận" }]}
            >
              <DistrictSelect parentVal={provinceId.toString()} disabled />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="Name" label="Tên đường">
              <Input />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="ShortName" label="Tên viết tắt">
              <Input />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="VerificationSource"
              label="Nguồn xác minh"
              rules={[{ required: true, whitespace: true, message: "Vui lòng nhập nguồn xác minh chính thức." }]}
            >
              <Input maxLength={500} placeholder="Ví dụ: quyết định / danh mục của cơ quan có thẩm quyền" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="RoadClassification"
              label="Phân loại đường"
              rules={[{ required: true, message: "Vui lòng phân loại đường." }]}
            >
              <Select
                placeholder="Chọn phân loại đường"
                options={[
                  { value: 1, label: "Đường công cộng" },
                  { value: 2, label: "Đường nội bộ" },
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label="Hình minh họa"
              name={"Images"}
              valuePropName="fileList"
              getValueFromEvent={(e: any) => {
                if (Array.isArray(e)) {
                  return e;
                }
                return e?.fileList;
              }}
            >
              <AppUpload
                multiple
                maxCount={1}
                accept="image/*"
                action={imagesApi.uploadUrl}
                model={{
                  TableName: ETableName.Address,
                  resize: false,
                  watermark: false,
                }}
                showUploadList={false}
                onDelete={(uid) => {
                  const imagesValue = form.getFieldValue(
                    "Images"
                  ) as IMyUploadFile[];
                  form.setFieldValue(
                    "Images",
                    imagesValue.filter((x) => x.uid !== uid)
                  );
                }}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </LucideModal>
  );
};

export default AddEditStreet;
