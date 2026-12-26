import { Select as LucideSelect } from "@/lib/components/antd-lucide";
import { Form, type SelectProps } from "antd";
import type { Rule } from "antd/es/form";
import type { ReactNode } from "react";
import { findInvalidVietnameseMobileNumber } from "./phone-validation";

type Props = {
  label?: ReactNode;
  name: string | string[];
  required?: boolean | undefined;
  placeholder?: string;
  options?: SelectProps["options"];
  onSearch?: (value: string) => void;
  onSelect?: (value: string) => void;
  validatePhoneNumbers?: boolean;
};
const validatePhoneNumber = async (_rule: Rule, value?: string[]) => {
  const invalidPhone = findInvalidVietnameseMobileNumber(value);
  if (invalidPhone) {
    throw new Error(`Số điện thoại ${invalidPhone} không hợp lệ`);
  }
};

export const MultiplePhoneNumber = ({
  label,
  name,
  required,
  placeholder,
  options,
  onSearch,
  onSelect,
  validatePhoneNumbers = true,
}: Props) => {
  return (
    <Form.Item
      label={label}
      name={name}
      rules={[
        {
          required,
          message: 'Số điện thoại không để trống!',
        },
        ...(validatePhoneNumbers ? [{ validator: validatePhoneNumber }] : []),
      ]}
    >
      <LucideSelect
        mode="tags"
        showSearch={Boolean(onSearch)}
        filterOption={onSearch ? false : undefined}
        maxTagCount="responsive"
        placeholder={placeholder}
        options={options}
        onSearch={onSearch}
        onSelect={onSelect}
      />
    </Form.Item>
  );
};
