import { InputNumber as LucideInputNumber, Select as LucideSelect } from "@/lib/components/antd-lucide";
import { Button, Divider, Space } from "antd";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";

import type { SelectType } from "@/lib/types/common";

type Props = Pick<SelectType, "classNames" | "listHeight"> & {
  value?: number | string | null;
  onChange?: (value: number) => void;
  placeholder: string;
  inputPlaceholder: string;
};

const initialItems = [1, 2, 3, 4, 5, 6];

export const RoomCountSelect = ({
  value,
  onChange,
  placeholder,
  inputPlaceholder,
  classNames,
  listHeight,
}: Props) => {
  const [items, setItems] = useState(initialItems);
  const [newValue, setNewValue] = useState<number>();
  const selectedValue = value == null ? undefined : Number(value);
  const availableItems = useMemo(() => {
    if (
      selectedValue === undefined ||
      !Number.isInteger(selectedValue) ||
      selectedValue < 1 ||
      items.includes(selectedValue)
    ) {
      return items;
    }

    return [...items, selectedValue].sort((a, b) => a - b);
  }, [items, selectedValue]);

  const addItem = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (newValue === undefined || !Number.isInteger(newValue) || newValue < 1) {
      return;
    }

    setItems((current) =>
      current.includes(newValue)
        ? current
        : [...current, newValue].sort((a, b) => a - b)
    );
    onChange?.(newValue);
    setNewValue(undefined);
  };

  return (
    <LucideSelect
      value={selectedValue}
      onChange={(nextValue) => onChange?.(Number(nextValue))}
      placeholder={placeholder}
      options={availableItems.map((item) => ({
        label: String(item),
        value: item,
      }))}
      showSearch
      allowClear={false}
      popupMatchSelectWidth={false}
      listHeight={listHeight ?? 232}
      classNames={{
        ...classNames,
        popup: {
          ...classNames?.popup,
          root: [
            classNames?.popup?.root,
            "property-editor-count-dropdown",
          ]
            .filter(Boolean)
            .join(" "),
        },
      }}
      popupRender={(menu) => (
        <>
          {menu}
          <Divider className="property-editor-count-dropdown__divider" />
          <Space
            className="property-editor-count-dropdown__footer"
            onMouseDown={(event) => event.preventDefault()}
          >
            <LucideInputNumber
              min={1}
              precision={0}
              controls={false}
              value={newValue}
              placeholder={inputPlaceholder}
              onChange={(nextValue) =>
                setNewValue(typeof nextValue === "number" ? nextValue : undefined)
              }
              onKeyDown={(event) => event.stopPropagation()}
            />
            <Button
              icon={<Plus size={14} />}
              onClick={addItem}
              disabled={
                newValue === undefined ||
                !Number.isInteger(newValue) ||
                newValue < 1
              }
            >
              Thêm
            </Button>
          </Space>
        </>
      )}
    />
  );
};
