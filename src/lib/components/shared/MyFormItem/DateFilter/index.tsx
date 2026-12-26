// DateFilter.tsx
import { Form, FormInstance, Input } from "antd";
import { DateRangeFilter } from "./DateRangeFilter";

type DateFilterProps = {
  form: FormInstance;
  placeholderText?: string;
  className?: string;
};

export const DateFilter = ({ form, placeholderText, className }: DateFilterProps) => {
  const fromDate: string | undefined = Form.useWatch("fromDate", form);
  const toDate: string | undefined = Form.useWatch("toDate", form);

  return (
    <>
      <Form.Item name="fromDate" hidden>
        <Input />
      </Form.Item>
      <Form.Item name="toDate" hidden>
        <Input />
      </Form.Item>
      <DateRangeFilter
        fromDate={fromDate}
        toDate={toDate}
        placeholderText={placeholderText}
        className={className}
        onChange={({ fromDate, toDate }) => {
          form.setFieldsValue({ fromDate, toDate });
        }}
      />
    </>
  );
};
