import { Cascader } from "antd";
import { ChevronDown } from "lucide-react";
import { useMemo } from "react";

import { useAdminContext } from "@/lib/stored";
import { buildTypeTree, splitPaths, toPaths } from "./prop-type-tree";

type Props = {
  id?: string;
  value?: number[];
  onChange?: (ids?: number[]) => void;
  /** Đang ở danh sách căn hộ: value là mã loại căn hộ. */
  isUnit?: boolean;
  /** Chọn loại thuộc danh sách kia (căn hộ ↔ nhà đất). */
  onSwitchList: (ids: number[]) => void;
};

export const PropTypeCascader = ({ id, value, onChange, isUnit = false, onSwitchList }: Props) => {
  const { propType, enumList } = useAdminContext();
  const tree = useMemo(
    // Loại hay dùng nằm cuối danh mục máy chủ, nên đảo ngược như PropTypeSelect.
    () => buildTypeTree([...propType].reverse(), enumList.ApartmentUnitType),
    [propType, enumList.ApartmentUnitType]
  );

  return (
    <div data-empty={isUnit ? "false" : undefined} className="property-type-cascader">
      <Cascader
        id={id}
        multiple
        allowClear
        options={tree}
        value={toPaths(tree, value ?? [], isUnit)}
        onChange={(paths) => {
          const { unitIds, propIds } = splitPaths(tree, paths);
          const [own, other] = isUnit ? [unitIds, propIds] : [propIds, unitIds];
          if (other.length) return onSwitchList(other);
          const isAllUnits = isUnit && own.length === tree[0].children?.length;
          onChange?.(own.length && !isAllUnits ? own : undefined);
        }}
        placeholder={isUnit ? "Tất cả chung cư" : "Loại BĐS"}
        expandTrigger="hover"
        maxTagCount="responsive"
        showSearch={false}
        suffixIcon={<ChevronDown size={16} strokeWidth={1.8} />}
        classNames={{ popup: { root: "property-type-cascader-dropdown" } }}
      />
    </div>
  );
};
