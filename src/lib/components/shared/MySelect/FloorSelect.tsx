import { InputNumber as LucideInputNumber } from "@/lib/components/antd-lucide";
import { Select as LucideSelect } from "@/lib/components/antd-lucide";
import {Button, Divider, Space} from 'antd';
import { Plus } from "lucide-react";
import { useMemo, useState } from 'react';

import type { SelectType } from "@/lib/types/common";

type Props = Pick<SelectType, "classNames" | "listHeight"> & {
  value?: number | null;
  onChange?: (val: number) => void;
  placeholder?: string;
};

export const FloorSelect = ({
  value,
  onChange,
  classNames,
  listHeight,
  placeholder = "Chọn",
}: Props) => {
  const [items, setItems] = useState(
    Array.from({ length: 11 }, (_, index) => index)
  );
  const [name, setName] = useState<number>();
  const availableItems = useMemo(() => {
    if (value === undefined || value === null || items.includes(value)) {
      return items;
    }

    return [...items, value].sort((a, b) => a - b);
  }, [items, value]);

  const addItem = (
    e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  ) => {
    e.preventDefault();
    if (name !== undefined && Number.isInteger(name) && name >= 0) {
      setItems((current) =>
        current.includes(name)
          ? current
          : [...current, name].sort((a, b) => a - b)
      );
      onChange?.(name);
    }
    setName(undefined);
  };

  return (
    <LucideSelect
      showSearch
      placeholder={placeholder}
      classNames={classNames}
      listHeight={listHeight}
      popupRender={(menu) => (
        <>
          {menu}
          <Divider className="property-editor-floor-dropdown__divider" />
          <Space className="property-editor-floor-dropdown__footer">
            <LucideInputNumber
              min={0}
              precision={0}
              controls={false}
              value={name}
              onChange={(val) => setName(typeof val === "number" ? val : undefined)}
              onKeyDown={(e) => e.stopPropagation()}
            />
            <Button
              type="text"
              icon={<Plus size={14} />}
              onClick={addItem}
              size="small"
              disabled={name === undefined || !Number.isInteger(name) || name < 0}
            >
              Thêm
            </Button>
          </Space>
        </>
      )}
      value={value}
      onChange={onChange}
      options={availableItems.map((item, idx) => ({
        label: idx === 0 ? 'Trệt' : item.toString(),
        value: item,
      }))}
    />
  );
};
