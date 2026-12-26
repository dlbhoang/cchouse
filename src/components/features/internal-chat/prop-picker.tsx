"use client";
import { Button, Popover, Select, type RefSelectProps } from "antd";
import { Building2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ETransType } from "@/lib/core/enum";
import { CopyProp } from "@/lib/core/utils/actionCopy";
import { useDebounce } from "@/lib/hooks/useDebounce";
import type { IPropResponse } from "@/lib/interfaces/Property/IProp";
import propertyApi from "@/services/api/property/propertyApi";

// CopyProp thụt lề 2 khoảng, để dòng trống và dòng chưa có giá trị (vd "Hướng:"); làm gọn cho tin nhắn.
export const propMessageText = (prop: IPropResponse) =>
  CopyProp(prop)
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.endsWith(":"))
    .join("\n");

/** Chọn nhanh một BĐS (bán hoặc thuê) theo mã/địa chỉ, trả về thông tin dạng sao chép để dán vào tin nhắn. */
export function PropPicker({ onPick, disabled }: { onPick: (text: string) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<IPropResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const search = useDebounce(query.trim(), 300);
  const selectRef = useRef<RefSelectProps>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    const params = { search: search || undefined, pageIndex: 1, pageSize: 10 };
    Promise.all(
      [ETransType.sell, ETransType.rent].map((TransType) =>
        propertyApi.get({ ...params, TransType }).then((r) => r.data ?? []).catch(() => []),
      ),
    )
      .then(([sell, rent]) => !cancelled && setItems([...sell, ...rent]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [open, search]);

  const pick = (id: number) => {
    const prop = items.find((x) => x.Id === id);
    if (!prop) return;
    onPick(propMessageText(prop));
    setOpen(false);
    setQuery("");
  };

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      afterOpenChange={(visible) => visible && selectRef.current?.focus()}
      trigger="click"
      placement="topLeft"
      title="Gửi thông tin bất động sản"
      content={
        <Select
          ref={selectRef}
          open
          showSearch
          filterOption={false}
          style={{ width: 280 }}
          placeholder="Gõ mã hoặc địa chỉ..."
          searchValue={query}
          onSearch={setQuery}
          onSelect={pick}
          loading={loading}
          notFoundContent={loading ? "Đang tìm..." : "Không tìm thấy bất động sản"}
          listHeight={240}
          options={items.map((p) => ({
            value: p.Id,
            label: `${p.Id} · ${p.DisplayPrice} · ${p.PropAddress.DisplayAddress ?? ""}`,
          }))}
        />
      }
    >
      <Button
        type="text"
        icon={<Building2 size={18} />}
        disabled={disabled}
        aria-label="Gửi thông tin bất động sản"
        title="Gửi thông tin bất động sản"
      />
    </Popover>
  );
}
