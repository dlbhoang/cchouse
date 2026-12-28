import SelectBase from "../base/SelectBase";
import { useAdminContext } from "@/lib/stored";
import { SelectType } from "@/lib/types/common";

export const LocationFeatureSelect = ({
  value,
  mode,
  onChange,
  ...props
}: SelectType) => {
  const { enumList } = useAdminContext();
  return (
    <SelectBase
      mode={mode}
      placeholder="Đặc điểm vị trí"
      allowClear
      options={enumList.LocationFeature.map((e) => ({
        label: e.Name,
        value: e.Value,
      }))}
      onChange={onChange}
      value={value}
      {...props}
    />
  );
};

// Danh mục dùng chung một enum: 1-4 là đặc điểm vị trí, từ 5 là đặc điểm nổi bật (giống bộ lọc BĐS).
const isPosition = (value: number) => value <= 4;

type GroupProps = Omit<SelectType, "value" | "onChange" | "mode"> & {
  group: "position" | "highlight";
  value?: number[] | null;
  onChange?: (value: number[]) => void;
};

/** Hai ô cùng giữ một mảng: mỗi ô chỉ hiện và đổi nhóm của mình. */
export const LocationFeatureGroupSelect = ({ group, value, onChange, ...props }: GroupProps) => {
  const current = value ?? [];
  const { enumList } = useAdminContext();
  const inGroup = (item: number) => isPosition(item) === (group === "position");
  return (
    <SelectBase
      placeholder="Chọn"
      allowClear
      {...props}
      mode="multiple"
      options={enumList.LocationFeature.filter((e) => inGroup(e.Value)).map((e) => ({
        label: e.Name,
        value: e.Value,
      }))}
      value={current.filter(inGroup)}
      onChange={(selected: number[]) =>
        onChange?.([...current.filter((item) => !inGroup(item)), ...(selected ?? [])])
      }
    />
  );
};
