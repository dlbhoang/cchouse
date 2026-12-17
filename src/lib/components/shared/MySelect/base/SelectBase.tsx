import { Select as LucideSelect } from "@/lib/components/antd-lucide";
import {type SelectProps, Spin} from "antd";
import type { JSXElementConstructor, ReactElement } from "react";

type SelectBaseProps = Omit<SelectProps, "options" | "onChange" | "mode"> & {
  value?: SelectProps["value"];
  loading?: boolean;
  notFoundContent?: SelectProps["notFoundContent"];
  mode?: "multiple" | "single" | "tags";
  allowClear?: SelectProps["allowClear"];
  showAllOption?: boolean;
  placeholder?: SelectProps["placeholder"];
  options?: SelectProps["options"];
  onChange?: (val: any, opts: any) => void;
  dropdownRender?: (
    menu: ReactElement<any, string | JSXElementConstructor<any>>
  ) => ReactElement<any, string | JSXElementConstructor<any>>;
};

const normalizeValue = (
  value: SelectProps["value"],
  options?: SelectProps["options"]
): SelectProps["value"] => {
  if (value === undefined || value === null || value === "") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalizeValue(item, options)) as Array<string | number>;
  }

  if (typeof value === "string") {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return value;
    }

    if (trimmedValue.includes(",")) {
      const pieces = trimmedValue
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      return pieces.map((item) => normalizeValue(item, options)) as Array<string | number>;
    }

    const matchedOption = options?.find(
      (option) => String(option?.value) === trimmedValue
    );

    if (matchedOption) {
      return matchedOption.value as number | string;
    }

    const numericValue = Number(trimmedValue);

    if (!Number.isNaN(numericValue) && String(numericValue) === trimmedValue) {
      return numericValue;
    }
  }

  return value;
};

const normalizeSearchText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLocaleLowerCase("vi");

const SelectBase = ({
  value,
  loading,
  notFoundContent,
  mode,
  placeholder,
  allowClear = true,
  showAllOption = true,
  options,
  showSearch = true,
  onChange,
  className,
  ...props
}: SelectBaseProps) => {
  const normalizedValue = normalizeValue(value, options);
  const antMode = mode === "single" ? undefined : mode;

  return (
    <LucideSelect
      {...props}
      className={className}
      showSearch={showSearch}
      allowClear={allowClear}
      mode={antMode}
      value={normalizedValue}
      placeholder={placeholder}
      optionFilterProp="children"
      onChange={(val, opts) => {
        if (onChange) {
          if (Array.isArray(val) && val.includes("all")) {
            const optionList = (options ?? []).filter((item: any) => !item.disabled);
            onChange(
              optionList.map((item: any) => item.value),
              optionList
            );
          } else {
            onChange(normalizeValue(val, options), opts);
          }
        }
      }}
      filterOption={(input, option) => {
        const label = normalizeSearchText((option?.label ?? "").toString());
        const slug = normalizeSearchText(((option as any)?.slug ?? "").toString());
        const normalizedInput = normalizeSearchText(input);

        return (
          label.includes(normalizedInput) ||
          slug.includes(normalizedInput)
        );
      }}
      maxTagCount="responsive"
      options={
        mode === "multiple" && showAllOption
          ? [
              {
                label: "Tất cả",
                value: "all",
              },
              ...(options ?? []),
            ]
          : options ?? []
      }
      loading={loading}
      notFoundContent={
        loading ? <Spin size="small" /> : notFoundContent ?? "Không có dữ liệu"
      }
    />
  );
};

export default SelectBase;
