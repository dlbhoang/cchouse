import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import {Col, Form, Input, Row} from "antd";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { mutate } from "swr";

import { globalHandleFailed } from "@/lib/core/utils/ant-func";
import type { INewsType } from "@/services/api/news/INews";
import newsTypeApi from "@/services/api/news/newsTypeApi";
import FloatLabel from "./FloatLabel"; // đường dẫn tùy cấu trúc project của bạn

type Props = {
  isModalOpen: boolean;
  model?: INewsType;
  handleCancel: () => void;
};

const AddEditModal = ({ isModalOpen, model, handleCancel }: Props) => {
  const [form] = Form.useForm<INewsType>();
  const [confirmLoading, setConfirmLoading] = useState(false);

  // theo dõi giá trị Name để biết label có nên nổi lên hay không
  const nameValue = Form.useWatch("Name", form);

  const onFinish = async (item: INewsType) => {
    try {
      setConfirmLoading(true);
      if (item.Id) {
        await newsTypeApi.update(item);
      } else {
        await newsTypeApi.add(item);
      }
      handleCancel();
    } finally {
      mutate(newsTypeApi.mutateKey);
      setConfirmLoading(false);
    }
  };

  useEffect(() => {
    if (model) {
      form.setFieldsValue({ ...model });
    } else {
      form.resetFields();
    }
  }, [form, model]);

  return (
    <LucideModal
      open={isModalOpen}
      title={model?.Id ? "Chỉnh sửa loại tin" : "Thêm mới chủ đề"}
      width={384}
      className="news-addtype-modal"
      closeIcon={<X size={24} />}
      centered
      onCancel={() => {
        form.resetFields();
        handleCancel();
      }}
      onOk={() => form.submit()}
      okText={model?.Id ? "Cập nhật" : "Thêm"}
      cancelText="Hủy bỏ"
      okButtonProps={{
        style: {
          backgroundColor: "#0588f0",
          borderColor: "#0588f0",
          borderRadius: 10,
          height: 40,
          fontWeight: 500,
          boxShadow: "none",
        },
      }}
      cancelButtonProps={{
        style: {
          borderRadius: 10,
          borderColor: "#e5e5e5",
          height: 40,
          fontWeight: 500,
        },
      }}
    >
      <Form
        name="basic"
        onFinish={onFinish}
        onFinishFailed={globalHandleFailed(form)}
        autoComplete="off"
        form={form}
        layout="vertical"
        disabled={confirmLoading}
      >
        <Form.Item name="Id" hidden>
          <Input />
        </Form.Item>

        <Row gutter={12} align="bottom">
          <Col span={24}>
            <Form.Item name="Name" rules={[{ required: true, message: "Vui lòng nhập chủ đề" }] }>
              <FloatLabel label="Chủ đề" value={nameValue} alwaysFloat>
                <Input placeholder="Nhập" />
              </FloatLabel>
            </Form.Item>
          </Col>
        </Row>
      </Form>

    </LucideModal>
  );
};

export default AddEditModal;