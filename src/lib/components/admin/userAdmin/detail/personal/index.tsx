import dayjs from "dayjs";
import { ChevronDown, Home, KeyRound } from "lucide-react";
import { useState } from "react";
import { ZONES, zoneDistrictIds, zonesFromDistrictIds, NO_LIMIT } from "@/lib/components/admin/userAdmin/form/userAccess/broker";
import ImagesPreview from "@/lib/components/shared/ImagesPreview";
import { appConst } from "@/lib/core/configs/appConst";
import { useAdminContext } from "@/lib/stored";
import { IUserAdminResponse } from "@/services/api/userAdmin/IUserAdmin";
import { fileServices } from "../../../../../../services/api/services/fileServices";
import "./personal.css";

type Props = {
  data: IUserAdminResponse;
};

const SECTIONS = ["Phân khúc", "Thông tin cá nhân", "Hồ sơ"] as const;

const date = (value: unknown) => (value ? dayjs(value as string).format("DD/MM/YYYY") : "Chưa cập nhật");
const time = (value: unknown) => (value ? dayjs(value as string, appConst.TIME_FORMAT).format(appConst.TIME_FORMAT) : "");

const Segment = ({ title, icon, from, to, unit, ids }: {
  title: string;
  icon: React.ReactNode;
  from?: number;
  to?: number;
  unit: string;
  ids: number[];
}) => {
  const { districts } = useAdminContext();
  const zones = zonesFromDistrictIds(ids, districts);
  const covered = new Set(zoneDistrictIds(zones, districts));
  const others = districts.filter((item) => ids.includes(item.Id) && !covered.has(item.Id)).map((item) => item.Name);
  const summary = [...zones.map((key) => `Khu ${key}`), ...others].join(", ");

  return (
    <section className="personal-card">
      <h3>{icon} {title}</h3>
      <p className="personal-price">
        {!to ? "—" : to >= NO_LIMIT ? `Từ ${from ?? 0}` : `${from ?? 0} - ${to}`}
        {!!to && <span> {unit}</span>}
      </p>
      {zones.length ? (
        <details>
          <summary>{summary} <ChevronDown size={16} /></summary>
          {ZONES.filter((zone) => zones.includes(zone.key)).map((zone) => (
            <div key={zone.key}>
              <b>Khu {zone.key}:</b>
              <ul>{zone.lines.map((line) => <li key={line.text}>{line.text}</li>)}</ul>
            </div>
          ))}
        </details>
      ) : (
        <b>{summary || "Chưa cập nhật"}</b>
      )}
    </section>
  );
};

const Files = ({ title, hint, value }: { title: string; hint: string; value: unknown }) => {
  const images = value ? fileServices.mapFromString(value as never) || [] : [];
  return (
    <section className="personal-card">
      <h3>{title} <small>({hint})</small></h3>
      {images.length ? <ImagesPreview images={images} imgWidth={96} /> : <p>Chưa cập nhật</p>}
    </section>
  );
};

const PersonalDetail = ({ data }: Props) => {
  const { enumList } = useAdminContext();
  const { Sex, Literacy } = enumList;
  const [section, setSection] = useState<(typeof SECTIONS)[number]>("Phân khúc");
  const access = data.UserAccess;
  const toIds = (value?: string | string[]) => Array.from(value ?? [], Number);

  const rows: [string, React.ReactNode][] = [
    ["Ngày sinh", date(data.DateOfBirth)],
    ["Giới tính", Sex.find((x) => x.Value === data.Sex)?.Name],
    ["Trình độ", Literacy.find((x) => x.Value === data.Literacy)?.Name],
    ["Điện thoại", data.Phone],
    ["Email", data.Email],
    ["Địa chỉ", data.Address],
    ["Địa chỉ tạm trú", data.TempAddress],
    ["Ngày vào làm", date(access?.DateStart)],
    ["Giờ làm việc", access?.TimeFrom && `${time(access.TimeFrom)} → ${time(access.TimeTo)}`],
    ["Lương", data.Salary ? `${Number(data.Salary).toLocaleString("vi-VN")}đ` : undefined],
    ["Hoa hồng", data.Commission ? `${data.Commission}%` : undefined],
    ["Bảo hiểm", data.Insurrance ? "Có" : "Không"],
    ["Du lịch", data.TravelBenefit ? "Có" : "Không"],
  ];

  return (
    <div className="personal-layout">
      <nav className="personal-menu" aria-label="Mục thông tin">
        {SECTIONS.map((name) => (
          <button key={name} type="button" aria-current={section === name} onClick={() => setSection(name)}>
            {name}
          </button>
        ))}
      </nav>

      {section === "Phân khúc" && (
        <div className="personal-segments">
          <Segment title="Phân khúc bán" icon={<Home size={18} />} from={access?.PriceFrm} to={access?.PriceTo} unit="Tỷ" ids={toIds(access?.DistrictIds)} />
          <Segment title="Phân khúc thuê" icon={<KeyRound size={18} />} from={access?.PriceRentFrm} to={access?.PriceRentTo} unit="Triệu" ids={toIds(access?.DistrictRentIds)} />
        </div>
      )}

      {section === "Thông tin cá nhân" && (
        <dl className="personal-rows">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || "Chưa cập nhật"}</dd>
            </div>
          ))}
        </dl>
      )}

      {section === "Hồ sơ" && (
        <div className="personal-files">
          <Files title="Hình ảnh CCCD" hint="CCCD mặt trước, CCCD mặt sau" value={data.IdentityImages} />
          <Files title="Hồ sơ đính kèm" hint="Bằng cấp, Chứng chỉ hành nghề, Đơn xin việc, CV,..." value={data.Images} />
        </div>
      )}
    </div>
  );
};

export default PersonalDetail;
