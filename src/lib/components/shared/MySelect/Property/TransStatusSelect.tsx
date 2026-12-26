import { ETransType } from "@/lib/core/enum";
import { useAdminContext } from "@/lib/stored";
import { SelectType } from "@/lib/types/common";
import SelectBase from "../base/SelectBase";

type Props = {
  transType: ETransType;
};
export const TransStatusSelect = ({
  transType,
  mode,
  value,
  onChange,
  allowClear,
  ...props
}: SelectType & Props) => {
  const { enumList } = useAdminContext();
  const fallbackStatuses = [
    { Name: "Đang bán", Value: 1 },
    { Name: "Đã giao dịch", Value: 2 },
    { Name: "Tạm ngưng", Value: 3 },
    { Name: "Chưa xác minh", Value: 4 },
    { Name: "Không bán", Value: 5 },
    { Name: "Chờ xoá", Value: 7 },
  ];
  // Thứ tự theo Figma: Chờ xóa (7) đứng trước Chưa xác minh (4), Không bán (5) cuối.
  const order = [1, 2, 3, 7, 4, 5];
  const statuses = [
    ...(enumList.TransStatus.length ? enumList.TransStatus : fallbackStatuses),
  ].sort((a, b) => order.indexOf(a.Value) - order.indexOf(b.Value));

  return (
    <SelectBase
      mode={mode}
      placeholder="Trạng thái giao dịch"
      allowClear={allowClear}
      listHeight={320}
      options={statuses.map((status) => ({
        label:
          status.Value === 1 && Number(transType) === ETransType.rent
            ? "Cho thuê"
            : status.Name,
        value: status.Value,
      }))}
      onChange={onChange}
      value={value}
      {...props}
    />
  );
};
