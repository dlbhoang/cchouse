import { Checkbox } from "antd";

import { useAdminContext } from "@/lib/stored";
import { CheckboxType } from "@/lib/types/common";
import type { IEnumItem } from "@/lib/interfaces/base/ISelectListBase";

const fallbackStructures: IEnumItem[] = [
  { Name: "Sân thượng", Value: 0 },
  { Name: "Lửng", Value: 1 },
  { Name: "Mái che thang", Value: 2 },
  { Name: "Tầng áp mái", Value: 3 },
];

export const getStructureOptions = (structures: IEnumItem[]) =>
  fallbackStructures
    .map((item) => structures.find((structure) => structure.Value === item.Value) ?? item)
    .concat(structures.filter((item) => !fallbackStructures.some((fallback) => fallback.Value === item.Value)));

export const StructuresCbx = ({ value, onChange }: CheckboxType) => {
  const { enumList } = useAdminContext();
  const structureOptions = getStructureOptions(enumList.Structures);

  return (
    <Checkbox.Group
      options={structureOptions.map((e) => ({
        label: e.Name,
        value: e.Value,
      }))}
      value={value}
      onChange={(e) => {
        if (onChange) onChange(e as string[]);
      }}
    />
  );
};
