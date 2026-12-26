import type { IMergeWard } from "@/services/api/mergeWardApi";
import { realDistrictName } from "@/lib/core/utils/myFormat";

/** "Phường mới (Phường cũ, Quận - ...)" như bản vẽ; không có dữ liệu sáp nhập thì chỉ giữ tên. */
export const wardLabel = (merges: IMergeWard[], id: number, name: string, isNew: boolean) => {
  const related = merges
    .filter((merge) => (isNew ? merge.NewWardId : merge.OldWardId) === id)
    .map((merge) =>
      [
        isNew ? merge.OldWardName : merge.NewWardName,
        realDistrictName(isNew ? merge.OldDistrictName : merge.NewDistrictName),
      ].filter(Boolean).join(", "),
    );
  return related.length ? `${name} (${related.join(" - ")})` : name;
};
