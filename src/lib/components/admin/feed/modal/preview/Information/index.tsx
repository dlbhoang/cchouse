import dayjs from "dayjs";
import type { IFeedResponse } from "@/services/api/feed/IFeed";

export default function FeedInformation({ data }: { data: IFeedResponse }) {
  const date = (value: IFeedResponse["StartDate"]) => value && dayjs(value).isValid() ? dayjs(value).format("DD/MM/YYYY") : "—";
  const code = data.Id > 0 ? `${data.Author?.IsAdmin ? "NB_" : ""}${data.Id}` : "—";
  const rows = [
    { label: "Mã tin & Loại tin", value: [code, data.FeedPricingTitle?.trim()].filter(Boolean).join(" - ") },
    { label: "Thời gian ra tin", value: data.Days > 0 ? `${data.Days} ngày` : "—" },
    { label: "Ngày đăng", value: date(data.StartDate) },
    { label: "Ngày hết hạn", value: date(data.ExpiredDate) },
    { label: "Số lần đăng tin", value: data.PostCount !== undefined && Number.isInteger(data.PostCount) && data.PostCount >= 0 ? `${data.PostCount} lần` : "—" },
  ];
  return <section className="feed-information" aria-label="Thông tin tin đăng">
    <header><h3>Thông tin tin đăng</h3><span className="feed-information-status"><img src="/images/feed-detail/status-dot.svg" alt="" />{data.StatusName || "—"}</span></header>
    <dl>{rows.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
  </section>;
}
