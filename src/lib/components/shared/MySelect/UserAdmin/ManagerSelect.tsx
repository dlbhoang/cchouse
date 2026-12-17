import SelectBase from "../base/SelectBase";
import { useAdminContext } from "@/lib/stored";
import { SelectType } from "@/lib/types/common";

export const ManagerSelect = ({ value, mode, onChange, placeholder = "Quản lý bởi" }: SelectType) => {
  const { managers } = useAdminContext();

  return (
    <SelectBase
      value={value}
      mode={mode}
      placeholder={placeholder}
      allowClear
      options={managers.map((e) => ({
        label: e.Name,
        value: e.Id ?? 0,
      }))}
      onChange={onChange}
    />
  );
};
