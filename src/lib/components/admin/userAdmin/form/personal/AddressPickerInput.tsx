import { Button, Form, Input, Popover, Switch } from "antd";
import { Check, ChevronDown, RotateCcw } from "lucide-react";
import { useState } from "react";

import { DistrictSelect } from "@/lib/components/shared/MySelect/Address/DistrictSelect";
import { ProvinceSelect } from "@/lib/components/shared/MySelect/Address/ProvinceSelect";
import { StreetSelect } from "@/lib/components/shared/MySelect/Address/StreetSelect";
import { WardSelect } from "@/lib/components/shared/MySelect/Address/WardSelect";

type Props = { value?: string; onChange?: (value: string) => void };
type Picked = { id: number; name: string };

const pick = (id: unknown, option: unknown): Picked | undefined =>
  id ? { id: Number(id), name: String((option as { label?: unknown } | undefined)?.label ?? "") } : undefined;

/** Ô địa chỉ vẫn gõ tay được; nút bên phải mở khung chọn tỉnh/phường/đường rồi ghép thành chuỗi. */
export const AddressPickerInput = ({ value, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [province, setProvince] = useState<Picked>();
  const [district, setDistrict] = useState<Picked>();
  const [ward, setWard] = useState<Picked>();
  const [street, setStreet] = useState<Picked>();
  const [houseNumber, setHouseNumber] = useState("");

  const streetParent = isNew ? province?.id : district?.id;
  // Đổi cấp trên thì các cấp dưới không còn hợp lệ.
  const clearBelowProvince = () => {
    setDistrict(undefined);
    setWard(undefined);
    setStreet(undefined);
  };

  const panel = (
    <Form component={false} layout="vertical">
      <div className="w-[320px] max-w-[calc(var(--app-vw100)-48px)]">
        <label className="mb-4 flex items-center justify-between gap-3 rounded-lg bg-[#f5f5f5] px-2 py-2">
          <span>Tìm theo địa chỉ mới sau sáp nhập</span>
          <Switch
            checked={isNew}
            onChange={(checked) => {
              setIsNew(checked);
              clearBelowProvince();
            }}
          />
        </label>
        <Form.Item label="Tỉnh/Thành phố" required>
          <ProvinceSelect
            className="w-full"
            placeholder="Chọn"
            value={province?.id}
            onChange={(id, option) => {
              setProvince(pick(id, option));
              clearBelowProvince();
            }}
          />
        </Form.Item>
        {!isNew && (
          <Form.Item label="Quận/Huyện" required>
            <DistrictSelect
              className="w-full"
              placeholder="Chọn"
              parentVal={province?.id}
              disabled={!province}
              value={district?.id}
              onChange={(id, option) => {
                setDistrict(pick(id, option));
                setWard(undefined);
                setStreet(undefined);
              }}
            />
          </Form.Item>
        )}
        <Form.Item label="Phường/Xã" required>
          <WardSelect
            className="w-full"
            placeholder="Chọn"
            parentVal={isNew ? province?.id : district?.id}
            isNew={isNew}
            disabled={isNew ? !province : !district}
            value={ward?.id}
            onChange={(id, option) => setWard(pick(id, option))}
          />
        </Form.Item>
        <Form.Item label="Đường/Phố">
          <StreetSelect
            className="w-full"
            placeholder="Chọn"
            parentVal={streetParent}
            isNew={isNew}
            disabled={!streetParent}
            value={street?.id}
            onChange={(id, option) => setStreet(pick(id, option))}
          />
        </Form.Item>
        <Form.Item label="Số nhà">
          <Input aria-label="Số nhà" placeholder="Nhập" value={houseNumber} onChange={(event) => setHouseNumber(event.target.value)} />
        </Form.Item>
        <div className="grid grid-cols-2 gap-2">
          <Button
            icon={<RotateCcw size={16} />}
            onClick={() => {
              setProvince(undefined);
              clearBelowProvince();
              setHouseNumber("");
            }}
          >
            Đặt lại
          </Button>
          <Button
            type="primary"
            icon={<Check size={16} />}
            disabled={!province || !ward || (!isNew && !district)}
            onClick={() => {
              const line = [houseNumber.trim(), street?.name].filter(Boolean).join(" ");
              onChange?.([line, ward?.name, isNew ? undefined : district?.name, province?.name].filter(Boolean).join(", "));
              setOpen(false);
            }}
          >
            Áp dụng
          </Button>
        </div>
      </div>
    </Form>
  );

  return (
    <Popover content={panel} trigger="click" placement="bottomRight" arrow={false} open={open} onOpenChange={(next) => !next && setOpen(false)}>
      <Input
        placeholder="Nhập"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        suffix={
          <Button
            type="text"
            size="small"
            aria-label="Chọn địa chỉ"
            aria-expanded={open}
            icon={<ChevronDown size={16} />}
            onClick={(event) => {
              event.stopPropagation();
              setOpen((current) => !current);
            }}
          />
        }
      />
    </Popover>
  );
};
