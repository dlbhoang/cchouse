import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import { Button } from "antd";
import { Check, EyeOff, MapPin, SquarePen } from "lucide-react";
import { useEffect, useState } from "react";
import { CombineAddress } from "@/lib/core/utils/myFormat";
import type { IStreetResponse, IWardResponse } from "@/lib/interfaces/ConfigAddress/IConfigAddress";
import type { IPropRequest } from "@/lib/interfaces/Property/IProp";
import { useAdminContext } from "@/lib/stored";
import streetApi from "@/services/api/streetApi";
import wardApi from "@/services/api/wardApi";
import "./preview.css";

type Props = {
  isModalOpen: boolean;
  model: IPropRequest;
  handleCancel: () => void;
  handleOk: () => void;
};

const Field = ({ label, value }: { label: string; value?: string | number | null }) => (
  <div className="property-preview__field"><span>{label}:</span><strong>{value === undefined || value === null || value === "" ? "—" : value}</strong></div>
);

const CheckedLabel = ({ children }: { children: string }) => (
  <span className="property-preview__checked-label">
    <span className="property-preview__checkbox"><Check size={14} aria-hidden="true" /></span>
    {children}
  </span>
);

const PropPreviewModal = ({ isModalOpen, model, handleCancel, handleOk }: Props) => {
  const { districts, propType, enumList } = useAdminContext();
  const [ward, setWard] = useState<IWardResponse>();
  const [street, setStreet] = useState<IStreetResponse>();
  const address = model.PropAddress;
  const wardId = address.WardId || address.OldWardId;
  const streetId = address.StreetId || address.OldStreetId;
  useEffect(() => {
    if (!isModalOpen || !wardId || !streetId) return;
    let active = true;
    Promise.all([wardApi.getById(wardId), streetApi.getById(streetId)])
      .then(([wardResult, streetResult]) => {
        if (active) { setWard(wardResult.data); setStreet(streetResult.data); }
      }).catch(() => { if (active) { setWard(undefined); setStreet(undefined); } });
    return () => { active = false; };
  }, [isModalOpen, wardId, streetId]);

  const enumName = (values: { Value: number; Name: string }[] | undefined, value: number) =>
    values?.find(item => Number(item.Value) === Number(value))?.Name;
  const district = districts.find(item => Number(item.Id) === Number(address.DistrictId || address.OldDistrictId));
  const propName = propType.find(item => Number(item.Id) === Number(address.PropTypeId))?.Name;
  const fullAddress = CombineAddress({ AddressNumber: address.AddressNumber || address.OldAddressNumber,
    StreetName: street?.Name, WardName: ward?.Name, DistrictName: district?.Name });
  const location = enumName(enumList.Location, address.Location);
  const status = enumName(enumList.StatusUsage, address.StatusUsage);
  const direction = enumName(enumList.Direction, address.Direction);
  const phones = model.CustomerType === 7
    ? []
    : Array.isArray(model.CustomerPhone)
      ? model.CustomerPhone.filter(Boolean)
      : [];
  const structures = Array.isArray(model.Structures) ? model.Structures.join(", ") : model.Structures;
  const area = (value?: number) => value ? `${value} m²` : undefined;
  const meters = (value?: number) => value ? `${value}m` : undefined;
  const price = (value?: number, method?: number) => value
    ? `${value} ${enumName(enumList.PaymentMethod, method ?? 0) ?? ""}`.trim()
    : undefined;
  const rentPeriod = [address.EndTimeRent, address.EndTimeRentUnit].filter(Boolean).join(" ");

  return <LucideModal
    title="KIỂM TRA THÔNG TIN"
    open={isModalOpen}
    width={1152}
    centered
    onCancel={handleCancel}
    className="property-preview"
    footer={<>
      <Button icon={<SquarePen size={16} />} onClick={handleCancel}>Chỉnh sửa</Button>
      <Button type="primary" icon={<Check size={16} />} onClick={handleOk}>Đồng ý</Button>
    </>}
  >
    <div className="property-preview__section">
      <div className="property-preview__section-heading">
        <h3>1. Địa chỉ</h3>
        {Number(model.RootId) === 3 && <CheckedLabel>Độc quyền</CheckedLabel>}
      </div>
      <div className="property-preview__grid property-preview__grid--four">
        <Field label="Trạng thái" value={model.TransType === 2 ? "Cho thuê" : "Đang bán"} />
        <Field label="Loại BĐS" value={propName} />
        <Field label="Tên bất động sản" value={address.PropName} />
        <Field label="Loại đất" value={enumName(enumList.UsageLaw, address.UsageLaw)} />
      </div>
      <Field label="Địa chỉ" value={fullAddress} />
      {address.Lat != null && address.Lng != null && <a href={`https://www.google.com/maps?q=${address.Lat},${address.Lng}`} target="_blank" rel="noreferrer"><MapPin size={20} /> Xem trên Google map ↗ <span>({address.Lat}, {address.Lng})</span></a>}
    </div>
    <div className="property-preview__section">
      <div className="property-preview__section-heading"><h3>2. Loại hình / Vị trí</h3></div>
      <div className="property-preview__grid property-preview__grid--five">
        <Field label="Vị trí" value={location} />
        <Field label="Vị trí đường" value={address.IsOneWay ? "1 chiều" : "2 chiều"} />
        <Field label="Độ rộng đường" value={meters(address.StreetWidth)} />
        <Field label="Đặc điểm" value={enumName(enumList.LocationFeature, address.LocationFeature)} />
        <Field label="Hướng" value={direction} />
        <Field label="Số lần rẽ" value={address.AlleyTurns} />
        <Field label="Lần rẽ 1" value={meters(address.AlleyValues?.[0])} />
        <Field label="Lần rẽ 2" value={meters(address.AlleyValues?.[1])} />
      </div>
    </div>
    <div className="property-preview__section">
      <div className="property-preview__section-heading"><h3>3. Diện tích / Hiện trạng</h3></div>
      <div className="property-preview__grid property-preview__grid--four">
        <Field label="Chiều rộng thực tế" value={meters(model.Width)} />
        <Field label="Chiều dài thực tế" value={meters(model.Length)} />
        <Field label="Mặt hậu thực tế" value={meters(model.BackSide)} />
        <Field label="Tổng DTTT" value={area(model.Area)} />
        <Field label="Chiều rộng theo CN" value={meters(address.WidthLegal)} />
        <Field label="Chiều dài theo CN" value={meters(address.LengthLegal)} />
        <Field label="Hiện trạng" value={structures} />
        <Field label="Tổng DTCN" value={area(address.AreaLegal)} />
        <Field label="Tổng DT sàn" value={area(model.FloorArea)} />
      </div>
    </div>
    <div className="property-preview__section">
      <div className="property-preview__section-heading">
        <h3>4. Khách hàng / Giá {model.TransType === 2 ? "thuê" : "bán"}</h3>
        {model.NoBroker && <CheckedLabel>Miễn trung gian</CheckedLabel>}
      </div>
      <div className="property-preview__grid property-preview__grid--four">
        <Field label={model.TransType === 2 ? "Giá thuê" : "Giá bán"} value={price(model.Price, model.PaymentMethod)} />
        <Field label="Hoa hồng" value={model.Commission} />
        <Field label="Pháp lý Nhà, đất" value={Array.isArray(address.Laws) ? address.Laws.map(law => enumName(enumList.Law, law) || law).join(", ") : undefined} />
        <Field label="Tình trạng nhà" value={status} />
        <Field label="Giá thuê" value={price(address.PriceForRent, address.PriceForRentMethod)} />
        <Field label="Thời gian thuê" value={rentPeriod} />
        <Field label="Nhận diện khách hàng" value={enumName(enumList.CustomerType, model.CustomerType)} />
        {phones.length > 0 && (
          <div className="property-preview__phone">
            <span>Điện thoại:</span>
            <strong>
              {model.CustomerName && `${model.CustomerName}: `}
              {phones.map((phone, index) => (
                <span key={phone}>
                  {index > 0 && ", "}
                  <a href={`tel:${phone}`}>{phone}</a>
                </span>
              ))}
            </strong>
            {model.IsHidePhone && <EyeOff size={20} aria-label="Số điện thoại đang được ẩn" />}
          </div>
        )}
      </div>
    </div>
  </LucideModal>;
};

export default PropPreviewModal;
