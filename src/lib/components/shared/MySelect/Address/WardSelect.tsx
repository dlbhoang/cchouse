import { message } from "antd";
import { useEffect, useState } from "react";
import type { IWardResponse } from "@/lib/interfaces/ConfigAddress/IConfigAddress";
import type { SelectType } from "@/lib/types/common";
import wardApi from "@/services/api/wardApi";
import SelectBase from "../base/SelectBase";

type Props = SelectType & {
  /**
   * Khi true: parentVal được hiểu là ProvinceId (địa chỉ mới sau sáp nhập,
   * bỏ qua cấp Quận/Huyện). Khi false/undefined: parentVal là DistrictId (mặc định).
   */
  isNew?: boolean;
  onDistrictChange?: (districtId?: number) => void;
};

export const WardSelect = ({
  parentVal,
  value,
  mode,
  isNew,
  onChange,
  onDistrictChange,
  ...props
}: Props) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<IWardResponse[]>([]);

  useEffect(() => {
    if (!parentVal) {
      setData([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    const fetchData = async () => {
      try {
        const result = await wardApi.get({
          ...(isNew ? { ProvinceId: parentVal } : { DistrictId: parentVal }),
          IsNew: isNew,
          pageIndex: 1,
          pageSize: 10000,
        });
        if (!active) return;
        const wards = result.data ?? [];
        setData(wards);
        if (isNew && wards.length === 0) {
          message.error("Chưa có dữ liệu phường / xã sau sáp nhập cho tỉnh / thành phố đã chọn.");
        }
      } catch (error) {
        if (!active) return;
        console.error("Failed to load wards.", error);
        setData([]);
        message.error(isNew ? "Không thể tải dữ liệu phường / xã sau sáp nhập." : "Không thể tải dữ liệu phường / xã.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchData();
    return () => {
      active = false;
    };
  }, [parentVal, isNew]);
  return (
    <SelectBase
      value={value}
      mode={mode}
      placeholder="Phường / Xã"
      allowClear
      options={data.map((e) => ({
        label: e.Name,
        value: e.Id,
        slug: e.Slug,
      }))}
      onChange={(nextValue, options) => {
        if (onDistrictChange) {
          const selectedWard = Array.isArray(nextValue)
            ? undefined
            : data.find((ward) => ward.Id === Number(nextValue));
          onDistrictChange(selectedWard?.DistrictId);
        }
        onChange?.(nextValue, options);
      }}
      loading={loading}
      {...props}
    />
  );
};
