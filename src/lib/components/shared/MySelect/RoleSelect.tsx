import { useAdminContext } from "@/lib/stored";
import { SelectType } from "@/lib/types/common";

import SelectBase from "./base/SelectBase";

export const RoleSelect = ({ value, mode, onChange, id, placeholder = "Chức vụ" }: SelectType & { id?: string }) => {
  const { roles } = useAdminContext();
  return (
    <SelectBase
      id={id}
      value={value}
      mode={mode}
      placeholder={placeholder}
      allowClear
      options={roles.map((e) => ({
        label: e.Name,
        value: e.Id,
      }))}
      onChange={onChange}
    />
  );
};
