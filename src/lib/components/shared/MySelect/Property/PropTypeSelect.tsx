import SelectBase from "../base/SelectBase";
import { useAdminContext } from "@/lib/stored";
import { SelectType } from "@/lib/types/common";

export const PropTypeSelect = ({
  mode,
  value,
  onChange,
  onOptionChange,
  placeholder = "Loại BĐS",
  ...props
}: SelectType & {
  onOptionChange?: (option?: { label: string; value: number | string }) => void;
}) => {
  const { propType } = useAdminContext();
  return (
    <SelectBase
      {...props}
      mode={mode}
      placeholder={placeholder}
      allowClear
      showSearch={props.showSearch}
      // Nhà phố và các loại hay dùng nằm cuối danh mục máy chủ, nên đảo ngược.
      options={[...propType].reverse().map((e) => ({
        label: e.Name,
        value: e.Id,
        disabled: !e.IsActive,
      }))}
      onChange={(selectedValue, option) => {
        onChange?.(selectedValue, option);
        onOptionChange?.(Array.isArray(option) ? undefined : option);
      }}
      value={value}
    />
  );
};
