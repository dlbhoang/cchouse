import { useAdminContext } from "@/lib/stored";

import { SelectProps } from "antd";
import SelectBase from "./base/SelectBase";

type Props = SelectProps & {
  /** Mã loại hình không hiện trong danh sách chọn. */
  exclude?: number[];
};

export const ApartmentUnitTypeSelect = ({ exclude = [], ...props }: Props) => {
  const { enumList } = useAdminContext();
  return (
    <SelectBase
      placeholder="Loại hình căn hộ"
      options={enumList.ApartmentUnitType.filter((e) => !exclude.includes(Number(e.Value))).map((e) => ({
        label: e.Name,
        value: e.Value,
      }))}
      {...props}
    />
  );
};
