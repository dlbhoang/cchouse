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

// Danh sách lấy từ trang Cài đặt > Kết cấu; chỉ dùng bản cứng khi API chưa trả về.
export const getStructureOptions = (structures: IEnumItem[] | undefined) =>
  structures?.length ? structures : fallbackStructures;

export const StructuresCbx = ({ value, onChange }: CheckboxType) => {
  const { enumList } = useAdminContext();
  // Đã có ô chọn số hầm riêng; chỉ giữ chip "Hầm" cho dữ liệu cũ đang chọn nó để còn bỏ chọn được.
  const structureOptions = getStructureOptions(enumList.Structures).filter(
    (e) =>
      e.Name.trim().toLowerCase() !== "hầm" ||
      value?.toString().split(",").includes(e.Value.toString())
  );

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
