import { message } from "antd";
import { useEffect, useState } from "react";

import type { IDistrictResponse } from "@/lib/interfaces/ConfigAddress/IConfigAddress";
import type { SelectType } from "@/lib/types/common";
import districtApi from "@/services/api/districtApi";
import SelectBase from "../base/SelectBase";
import { sortDistricts } from "../property-options";

export const DistrictSelect = ({
  value,
  parentVal,
  onChange,
  ...props
}: SelectType) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<IDistrictResponse[]>([]);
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
        const result = await districtApi.get({
          ProvinceId: parentVal,
          pageIndex: 1,
          pageSize: 10000,
        });
        if (active) setData(result.data ?? []);
      } catch (error) {
        if (!active) return;
        console.error("Failed to load districts.", error);
        setData([]);
        message.error("Không thể tải dữ liệu quận / huyện.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchData();
    return () => {
      active = false;
    };
  }, [parentVal]);

  return (
    <SelectBase
      value={value}
      placeholder="Quận / Huyện"
      options={sortDistricts(data).map((e) => ({
        label: e.Name,
        value: e.Id,
        slug: e.Slug,
      }))}
      onChange={onChange}
      loading={loading}
      {...props}
    />
  );
};
