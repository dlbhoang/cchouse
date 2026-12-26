import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import {Col, Form, Input, Row} from "antd";
import { useEffect, useState } from "react";

import { globalHandleFailed } from "@/lib/core/utils/ant-func";
import {
  IPropTypeRequest,
  IPropTypeResponse,
} from "@/lib/interfaces/Property/IPropType";
import { requiredMarkAfter } from "@/lib/pages/config/role/requiredMark";
import propTypeApi from "@/services/api/property/propTypeApi";

const { TextArea } = Input;

type Props = {
  isModalOpen: boolean;
  model?: IPropTypeResponse;
  readOnly?: boolean;
  handleCancel: () => void;
  handleMutate: () => void;
};

const PropTypeRequestModal = ({
  isModalOpen,
  model,
  readOnly,
  handleCancel,
  handleMutate,
}: Props) => {
  // const status = Object.entries(EUserAdminStatus);
  const [form] = Form.useForm();
  const [confirmLoading, setConfirmLoading] = useState(false);

  const onFinish = async (item: IPropTypeRequest) => {
    console.log("Success:", item);
    try {
      setConfirmLoading(true);
      if (model) {
        Object.assign(model, item);
        await propTypeApi.update({
          ...model,
        });
      } else {
        await propTypeApi.add(item);
      }
    } finally {
      handleMutate();
      setConfirmLoading(false);
      handleCancel();
    }
  };

  useEffect(() => {
    if (!isModalOpen) return;
    form.resetFields();
    if (model) {
      form.setFieldsValue({
        ...model,
        TransTypes: model?.TransTypes
          ? model?.TransTypes?.toString().split(",")
          : [],
      });
    }
  }, [form, model, isModalOpen]);

  return (
    <LucideModal
      title={
        readOnly
          ? "CHI TIẾT LOẠI BẤT ĐỘNG SẢN"
          : (model?.Id ?? 0) > 0
            ? "CHỈNH SỬA LOẠI BẤT ĐỘNG SẢN"
            : "THÊM MỚI LOẠI BẤT ĐỘNG SẢN"
      }
      maskClosable={false}
      open={isModalOpen}
      confirmLoading={confirmLoading}
      width={640}
      onCancel={() => {
        form.resetFields();
        handleCancel();
      }}
      onOk={() => form.submit()}
      okText="Lưu"
      okButtonProps={{ hidden: readOnly }}
      cancelText="Đóng"
    >
      <Form
        name="basic"
        onFinish={onFinish}
        onFinishFailed={globalHandleFailed(form)}
        autoComplete="off"
        form={form}
        layout="vertical"
        disabled={readOnly}
        requiredMark={requiredMarkAfter}
      >
        <Form.Item name="Id" hidden>
          <Input />
        </Form.Item>

        <Form.Item name="ShowWebsite" hidden>
          <Input />
        </Form.Item>

        <Row gutter={12}>
          <Col xs={24}>
            <Form.Item
              label="Tên loại"
              name="Name"
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
          </Col>
          {/* <Col xs={12}>
            <Form.Item
              label="Loại giao dịch"
              name="TransTypes"
              rules={[{ required: true }]}
            >
              <TransTypeSelect mode="multiple" />
            </Form.Item>
          </Col> */}

          <Col span={24}>
            <Form.Item label="Ghi chú" name="Note">
              <TextArea
                rows={3}
                maxLength={150}
                showCount={{ formatter: ({ count }) => `${count}/150 kí tự` }}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </LucideModal>
  );
};

export default PropTypeRequestModal;
