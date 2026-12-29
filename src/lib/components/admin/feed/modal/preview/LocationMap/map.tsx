"use client";
import { useEffect, useRef, useState } from "react";
import { Dropdown } from "antd";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Archipelagos from "@/lib/components/shared/map/archipelagos";
import type { IFeedResponse } from "@/services/api/feed/IFeed";

type Props = { data: IFeedResponse; position: {lat: number; lng: number} };
const point = L.divIcon({ className: "feed-location-point", html: '<img src="/images/feed-detail/map/point.svg" alt="">', iconSize: [10, 5], iconAnchor: [5, 0], popupAnchor: [0, -32] });
// shortcut: OSM basemaps differ from the Figma basemap; replace when its provider is configured.
const tiles = ["https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", "https://{s}.tile.openstreetmap.de/{z}/{x}/{y}.png"];
function MapContent({ data, position }: Props) {
  const map = useMap();
  const marker = useRef<L.Marker>(null);
  const [layer, setLayer] = useState(0);
  const p = data.Property;
  const address = [[p.ShowAddressNumber ? p.AddressNumber : "", p.StreetName].filter(Boolean).join(" "), p.WardName, p.DistrictName, p.ProvinceName].filter(Boolean).join(", ");
  useEffect(() => { marker.current?.openPopup(); }, []);
  return <>
    <TileLayer key={layer} url={tiles[layer]} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
    <Archipelagos coverBasemap />
    <Marker position={position} icon={point} ref={marker} alt="Vị trí bất động sản" title="Xem thông tin bất động sản">
      <Tooltip permanent direction="top" offset={[0,-3]} className="feed-location-price">{p.HiddenPrice ? "Thoả thuận" : p.DisplayPrice || "—"}</Tooltip>
      <Popup className="feed-location-popup" maxWidth={360} minWidth={220} closeButton={false} autoPanPadding={[60,60]}>
        <div className="feed-location-popup-heading"><span>Mã: {data.Id}</span><strong>{address || "Chưa có địa chỉ"}</strong></div>
        {p.CustomDisplayStructures && <p>Kết cấu: <span>{p.CustomDisplayStructures}</span></p>}
        <p>Loại: <span>{p.PropTypeName || "—"}</span></p>
        <div className="feed-location-popup-metrics"><p>DTTT: <span>{p.Area > 0 ? `${p.Area}m²` : "—"}{p.Width > 0 && p.Length > 0 ? ` (${p.Width}x${p.Length})m` : ""}</span></p><img src="/images/feed-detail/map/divider.svg" alt="" /><p>Giá: <strong>{p.HiddenPrice ? "Thoả thuận" : p.DisplayPrice || "—"}</strong>{!p.HiddenPrice && p.PricePerSquareMeter && <span> {p.PricePerSquareMeter}</span>}</p></div>
      </Popup>
    </Marker>
    <div className="feed-location-controls" ref={node => { if(node) L.DomEvent.disableClickPropagation(node); }}>
      <Dropdown menu={{ selectedKeys: [String(layer)], items: [{key:"0",label:"Bản đồ tiêu chuẩn"},{key:"1",label:"Bản đồ OSM DE"}], onClick: ({key}) => setLayer(Number(key)) }} trigger={["click"]}><button type="button" aria-label="Chọn lớp bản đồ"><img src="/images/feed-detail/map/layers.svg" alt="" /></button></Dropdown>
      <button type="button" aria-label="Phóng to bản đồ" onClick={() => map.zoomIn()}><img src="/images/feed-detail/map/zoom-in.svg" alt="" /></button>
      <button type="button" aria-label="Thu nhỏ bản đồ" onClick={() => map.zoomOut()}><img src="/images/feed-detail/map/zoom-out.svg" alt="" /></button>
      <button type="button" aria-label="Về vị trí bất động sản" onClick={() => { map.setView(position,16, {animate: false}); marker.current?.closePopup().openPopup(); }}><img src="/images/feed-detail/map/center.svg" alt="" /></button>
    </div>
  </>;
}
export default function ListingMap(props: Props) {
  return <MapContainer center={props.position} zoom={16} zoomControl={false} scrollWheelZoom={false} className="feed-location-map"><MapContent {...props}/></MapContainer>;
}
