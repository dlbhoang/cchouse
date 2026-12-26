import { Modal as LucideModal, Select as LucideSelect } from "@/lib/components/antd-lucide";
import { Button, Col, Form, FormInstance, Row, Typography } from "antd";
import { Check, ChevronDown, RotateCcw } from "lucide-react";
import { useState } from "react";
import type { ValidateErrorEntity } from "rc-field-form/lib/interface";

import { CombineStructures } from "@/lib/core/utils/myFormat";
import { useAdminContext } from "@/lib/stored";
import type { SelectType } from "@/lib/types/common";
import { getStructureOptions, StructuresCbx } from "../../MyCheckbox/StructuresCbx";
import { FloorSelect } from "@/lib/components/shared/MySelect/FloorSelect";

type Props = {
  form: FormInstance;
  namePath?: {
    FloorsItem: string | string[];
    StructuresItem: string | string[];
    BasementItem: string | string[];
  };
  selectProps?: Pick<SelectType, "classNames" | "listHeight">;
};

type BasementSelectProps = Pick<SelectType, "classNames" | "listHeight"> & {
  value?: number | null;
  onChange?: (value: number) => void;
};

const BasementSelect = ({
  value,
  onChange,
  classNames,
  listHeight,
}: BasementSelectProps) => (
  <LucideSelect
    value={value && value > 0 ? value : undefined}
    onChange={(nextValue) => onChange?.(nextValue == null ? 0 : Number(nextValue))}
    placeholder="Chọn hầm"
    showSearch={false}
    allowClear
    classNames={classNames}
    listHeight={listHeight}
    options={Array.from({ length: 5 }, (_, index) => ({
      label: String(index + 1),
      value: index + 1,
    }))}
  />
);

const defaultItems = {
  FloorsItem: ["Property", "Floors"],
  StructuresItem: ["Property", "Structures"],
  BasementItem: ["Property", "Basement"],
};
const labelCol = {
  xs: 24,
};
const isValidateErrorEntity = (error: unknown): error is ValidateErrorEntity =>
  typeof error === "object" &&
  error !== null &&
  "errorFields" in error &&
  Array.isArray(error.errorFields);

export const AdvStructures = ({
  form,
  namePath = defaultItems,
  selectProps,
}: Props) => {
  const { enumList } = useAdminContext();
  const [open, setOpen] = useState(false);

  const title = CombineStructures(getStructureOptions(enumList.Structures), {
    Basement: form.getFieldValue(namePath.BasementItem),
    Floors: form.getFieldValue(namePath.FloorsItem),
    Structures: form.getFieldValue(namePath.StructuresItem),
  });

  const resetValues = () => {
    form.setFieldValue(namePath.BasementItem, 0);
    form.setFieldValue(namePath.FloorsItem, undefined);
    form.setFieldValue(namePath.StructuresItem, []);
  };

  const applyValues = async () => {
    try {
      await form.validateFields([
        namePath.FloorsItem,
        namePath.BasementItem,
        namePath.StructuresItem,
      ]);
    } catch (error) {
      if (isValidateErrorEntity(error)) return;
      throw error;
    }

    setOpen(false);
  };

  return (
    <>
      <Button
        block
        className="property-structure-trigger"
        style={{ fontSize: 14, fontWeight: 400 }} // là ô chọn, không phải nút
        onClick={() => setOpen(true)}
        title={title}
      >
        <Typography.Text
          ellipsis
          className={title ? "property-structure-trigger__value" : "property-structure-trigger__placeholder"}
        >
          {title || "Chọn kết cấu"}
        </Typography.Text>
        <ChevronDown size={16} className="property-structure-trigger__icon" aria-hidden="true" />
      </Button>

      <LucideModal
        title="Kết cấu"
        className="property-editor__structures-modal"
        width={384}
        maskClosable={false}
        open={open}
        onCancel={() => setOpen(false)}
        footer={
          <div className="property-editor__structures-modal-footer">
            <Button icon={<RotateCcw size={14} />} onClick={resetValues}>
              Đặt lại
            </Button>
            <Button
              type="primary"
              icon={<Check size={14} />}
              onClick={applyValues}
            >
              Áp dụng
            </Button>
          </div>
        }
      >
        <Row gutter={12}>
          <Col span={24}>
            <Form.Item
              label="Hầm"
              labelCol={labelCol}
              name={namePath.BasementItem}
              rules={[{ required: true }]}
            >
              <BasementSelect {...selectProps} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label="Số lầu"
              labelCol={labelCol}
              name={namePath.FloorsItem}
              rules={[{ required: true }]}
            >
              <FloorSelect {...selectProps} placeholder="Chọn số lầu" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              label="Kết cấu thêm"
              labelCol={labelCol}
              name={namePath.StructuresItem}
            >
              <StructuresCbx />
              {/* <StructuresSelect mode="multiple" /> */}
            </Form.Item>
          </Col>
        </Row>
      </LucideModal>
    </>
  );
};
