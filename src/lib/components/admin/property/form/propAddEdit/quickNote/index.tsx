"use client";
import { Button, FormInstance, Input, message, Modal, Tooltip } from "antd";
import { Wand2 } from "lucide-react";
import type { TextAreaRef } from "antd/es/input/TextArea";
import { useRef, useState } from "react";
import { getStructureOptions } from "@/lib/components/shared/MyCheckbox/StructuresCbx";
import { hcmFirst } from "@/lib/components/shared/MySelect/property-options";
import { ETransType } from "@/lib/core/enum";
import { calculateArea } from "@/lib/core/utils/ant-func";
import { expandAbbreviations } from "@/lib/components/shared/noteModal/abbreviation";
import { useNoteAbbreviations } from "@/lib/components/shared/noteModal/useNoteAbbreviations";
import { useAdminContext } from "@/lib/stored";
import districtApi from "@/services/api/districtApi";
import streetApi from "@/services/api/streetApi";
import wardApi from "@/services/api/wardApi";
import { findByName, findEnum, parseNote, plainName, type ParsedNote } from "./parse-note";

const ALL = { pageIndex: 1, pageSize: 10000 };
const NOTE_MAX = 300; // bằng maxLength của ô "Ghi chú nội bộ"

const QuickNoteFill = ({ form, floating }: { form: FormInstance; floating?: boolean }) => {
  const { enumList, provinces, propType } = useAdminContext();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const textRef = useRef<TextAreaRef>(null);
  const abbreviations = useNoteAbbreviations();

  // Dò mã trong danh mục: địa chỉ cũ Tỉnh → Quận → Phường → Đường; địa chỉ sau sáp nhập Tỉnh → Phường → Đường.
  const resolveAddress = async (r: ParsedNote, filled: string[]) => {
    const current = form.getFieldValue("PropAddress") ?? {};
    const isNew = Boolean(current.IsNewAddress);
    const address: Record<string, unknown> = {};
    // Ghi chú thường không ghi tỉnh: dùng tỉnh đang chọn, chưa chọn thì lấy TP.HCM như ô chọn tỉnh.
    const province = findByName(provinces, r.province)
      ?? provinces.find((p) => p.Id === Number(current.ProvinceId))
      ?? hcmFirst(provinces)[0];

    if (r.addressNumber) {
      address[isNew ? "AddressNumber" : "OldAddressNumber"] = r.addressNumber;
      filled.push("Số nhà");
    }
    if (province && (r.district || r.ward || r.province)) {
      address.ProvinceId = province.Id;
      filled.push("Tỉnh / thành");
    }

    if (isNew && province && r.ward) {
      const ward = findByName((await wardApi.get({ ProvinceId: province.Id, IsNew: true, ...ALL })).data ?? [], r.ward);
      if (ward) {
        Object.assign(address, { WardId: ward.Id, StreetId: undefined, ...(ward.DistrictId ? { DistrictId: ward.DistrictId } : {}) });
        filled.push("Phường / xã");
        if (r.street) {
          const street = findByName((await streetApi.get({ WardId: ward.Id, IsNew: true, ...ALL })).data ?? [], r.street);
          if (street) { address.StreetId = street.Id; filled.push("Tên đường"); }
        }
      }
    }

    const district = !isNew && province && r.district
      ? findByName((await districtApi.get({ ProvinceId: province.Id, ...ALL })).data ?? [], r.district)
      : undefined;
    if (district) {
      Object.assign(address, { ProvinceId: province!.Id, OldDistrictId: district.Id, DistrictId: district.Id,
        OldWardId: undefined, WardId: undefined, OldStreetId: undefined, StreetId: undefined });
      filled.push("Quận / huyện");

      const ward = r.ward
        ? findByName((await wardApi.get({ DistrictId: district.Id, ...ALL })).data ?? [], r.ward)
        : undefined;
      if (ward) { Object.assign(address, { OldWardId: ward.Id, WardId: ward.Id }); filled.push("Phường / xã"); }

      if (r.street) {
        // Lọc như ô chọn đường: đường chưa gắn phường vẫn được tính.
        const streets = ((await streetApi.get({ DistrictId: district.Id, ...ALL })).data ?? [])
          .filter((s) => !ward || !s.OldWardId || s.OldWardId === ward.Id);
        const street = findByName(streets, r.street);
        if (street) { Object.assign(address, { OldStreetId: street.Id, StreetId: street.Id }); filled.push("Tên đường"); }
      }
    }

    if (Object.keys(address).length) form.setFieldsValue({ PropAddress: { ...form.getFieldValue("PropAddress"), ...address } });
  };

  const fill = async () => {
    setLoading(true);
    try {
      await fillAll();
    } catch (error) {
      console.error("Quick note fill failed.", error);
      message.error("Không thể tra danh mục địa chỉ. Các ô khác vẫn được điền.");
    } finally {
      setLoading(false);
    }
  };

  const fillAll = async () => {
    const r = parseNote(text);
    const values: Record<string, unknown> = {};
    const address: Record<string, unknown> = {};
    const filled: string[] = [];
    const set = (target: Record<string, unknown>, key: string, value: unknown, label: string) => {
      if (value == null || (Array.isArray(value) && !value.length)) return;
      target[key] = value;
      if (!filled.includes(label)) filled.push(label);
    };
    const unitOf = (unit: string) => enumList.PaymentMethod.find((e) => plainName(e.Name) === plainName(unit))?.Value;
    const isRent = Number(form.getFieldValue("TransType")) === ETransType.rent;

    set(values, "CustomerPhone", r.phones, "Điện thoại");
    set(values, "CustomerName", r.customerName, "Tên khách");
    set(values, "CustomerType", findEnum(enumList.CustomerType, r.customerType)?.Value, "Nhận diện khách hàng");

    // Tin cho thuê lấy giá thuê; tin bán không lấy giá thuê làm giá bán mà đưa vào ô "Giá thuê" hiện tại.
    const price = isRent ? r.rentPrice ?? r.price : r.priceIsRent ? undefined : r.price;
    if (price != null) {
      set(values, "Price", price, "Giá");
      set(values, "PaymentMethod", unitOf(isRent && r.rentPrice != null ? "triệu" : r.priceUnit!), "Giá");
    }
    if (!isRent && r.rentPrice != null) {
      set(address, "PriceForRent", r.rentPrice, "Giá thuê");
      set(address, "PriceForRentMethod", unitOf("triệu"), "Giá thuê");
    }
    if (r.rentTerm) {
      set(address, "EndTimeRent", r.rentTerm.value, "Thời hạn thuê");
      set(address, "EndTimeRentUnit", r.rentTerm.unit, "Thời hạn thuê");
    }
    set(values, "Commission", r.commission, "Hoa hồng");

    set(values, "Width", r.width, "Chiều rộng");
    set(values, "Length", r.length, "Chiều dài");
    set(values, "BackSide", r.backSide, "Mặt hậu");
    set(values, "Area", r.area, "Diện tích");
    set(address, "AreaLegal", r.areaLegal, "DT công nhận");
    set(values, "FloorArea", r.floorArea, "DT sàn");
    set(values, "Floors", r.floors, "Số lầu");
    set(values, "Basement", r.basement, "Hầm");
    const structureOptions = getStructureOptions(enumList.Structures);
    set(values, "Structures", r.structures.map((s) => findEnum(structureOptions, s)?.Value).filter((v) => v != null), "Kết cấu");
    set(values, "Bedroom", r.bedroom, "Số phòng");
    set(values, "Bathroom", r.bathroom, "Số toilet");

    const type = r.propTypes.map((name) => findEnum(propType, name)).find(Boolean);
    set(address, "PropTypeId", type?.Id, "Loại BĐS");
    set(address, "PropName", r.propName, "Tên BĐS");
    set(address, "UsageLaw", findEnum(enumList.UsageLaw, r.usageLaw)?.Value, "Mục đích sử dụng");
    set(address, "Location", r.location, "Vị trí");
    // Ô "Độ rộng đường" chỉ hiện với mặt tiền, ô "Cách mặt tiền" và số lần rẽ chỉ hiện với hẻm.
    if (r.location !== 2) set(address, "StreetWidth", r.streetWidth, "Độ rộng đường");
    if (r.location === 2) {
      set(address, "DistanceToFont", r.distanceToFront, "Cách mặt tiền");
      if (r.alleyWidth != null) {
        set(address, "AlleyTurns", r.alleyTurns, "Hẻm");
        set(address, "AlleyValues", Array.from({ length: r.alleyTurns ?? 1 }, (_, i) => (i === 0 ? r.alleyWidth : null)), "Hẻm");
      }
    }
    set(address, "LocationFeature", findEnum(enumList.LocationFeature, r.locationFeature)?.Value, "Đặc điểm vị trí");
    set(address, "Direction", findEnum(enumList.Direction, r.direction)?.Value, "Hướng");
    set(address, "Laws", r.laws.map((l) => findEnum(enumList.Law, l)?.Value).filter((v) => v != null), "Pháp lý");
    set(values, "Furniture", r.furniture, "Nội thất");
    set(address, "StatusUsage", findEnum(enumList.StatusUsage, r.statusUsage)?.Value, "Tình trạng nhà");

    // Chép ghi chú vào "Ghi chú nội bộ" khi ô đang trống: đổi viết tắt sang chữ đầy đủ vì ô này chặn viết tắt,
    // và cắt ở khoảng trắng cuối cùng trong giới hạn 300 ký tự.
    let noteCut = false;
    if (!String(form.getFieldValue("Note") ?? "").trim()) {
      let note = expandAbbreviations(text.trim().replace(/\s+/g, " "), abbreviations);
      if (note.length > NOTE_MAX) {
        note = note.slice(0, NOTE_MAX).replace(/\s+\S*$/, "");
        noteCut = true;
      }
      set(values, "Note", note, "Ghi chú nội bộ");
    }

    form.setFieldsValue({ ...values, PropAddress: { ...form.getFieldValue("PropAddress"), ...address } });
    // setFieldsValue không kích hoạt onValuesChange, nên tự tính diện tích khi ghi chú không có sẵn.
    if (r.area == null) calculateArea(form, form.getFieldsValue(true));
    try {
      await resolveAddress(r, filled);
    } finally {
      if (!filled.length) message.warning("Không tìm thấy thông tin nào để điền.");
      else message.success(`Đã điền: ${filled.join(", ")}. Vui lòng kiểm tra lại.`);
      // Trang thêm mới chỉ hiện ô điện thoại sau khi chọn "Nhận diện khách hàng".
      if (noteCut) message.info(`Ghi chú dài hơn ${NOTE_MAX} ký tự nên đã được cắt bớt, vui lòng xem lại ô Ghi chú nội bộ.`);
      if (r.phones.length && form.getFieldValue("CustomerType") == null)
        message.info("Chọn \"Nhận diện khách hàng\" để hiện số điện thoại đã điền.");
    }
  };

  return (
    <>
      <Tooltip title="Nhập nhanh từ ghi chú" placement="left">
        {floating ? (
          // Cùng cột, ngay trên bong bóng chat (chat: bottom-24/right-4, md: bottom-6/right-6, cao 56px).
          <button
            type="button"
            aria-label="Nhập nhanh từ ghi chú"
            onClick={() => setOpen(true)}
            className="fixed bottom-[164px] right-4 z-[59] flex size-14 items-center justify-center rounded-full bg-[#4f46e5] text-white shadow-lg transition hover:bg-[#4338ca] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] md:bottom-[92px] md:right-6"
          >
            <Wand2 size={24} />
          </button>
        ) : (
          <Button icon={<Wand2 size={18} />} aria-label="Nhập nhanh từ ghi chú" onClick={() => setOpen(true)} />
        )}
      </Tooltip>
      <Modal
        open={open}
        title="Dán ghi chú để tự động nhập"
        onCancel={() => setOpen(false)}
        okText="Tự động nhập"
        cancelText="Đóng"
        okButtonProps={{ icon: <Wand2 size={16} />, disabled: !text.trim(), loading }}
        onOk={async () => { await fill(); setOpen(false); }}
        afterOpenChange={(visible) => visible && textRef.current?.focus()}
      >
        <Input.TextArea
          ref={textRef}
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Dán nội dung copy từ tin đăng hoặc tin nhắn, ví dụ: Bán nhà 123/4 Nguyễn Trãi, P.2, Q5. 4x18m, 1 trệt 2 lầu, 3PN 2WC, hướng Đông Nam, sổ hồng, giá 5 tỷ 2, LH chị Lan 0912 345 678"
          aria-label="Ghi chú để tự động nhập"
        />
      </Modal>
    </>
  );
};

export default QuickNoteFill;
