"use client";
import { useEffect } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Archipelagos from "@/lib/components/shared/map/archipelagos";

type Point = { lat: number; lng: number };
type Props = { position?: Point; onPick: (point: Point) => void };

const HCM: Point = { lat: 10.7769, lng: 106.7009 };

function PickLayer({ position, onPick }: Props) {
  const map = useMap();
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  // Search result or form value changed: move the view to it.
  useEffect(() => { if (position) map.setView(position, Math.max(map.getZoom(), 17)); }, [map, position?.lat, position?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  return position ? <CircleMarker center={position} radius={9} pathOptions={{ color: "#fff", weight: 3, fillColor: "#0688f0", fillOpacity: 1 }} /> : null;
}

/** Bản đồ chọn vị trí: bấm vào đâu thì lấy toạ độ ở đó. */
export default function PickMap({ position, onPick }: Props) {
  return (
    <MapContainer center={position ?? HCM} zoom={position ? 17 : 12} className="property-location-map__leaflet">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
      <Archipelagos coverBasemap />
      <PickLayer position={position} onPick={onPick} />
    </MapContainer>
  );
}
