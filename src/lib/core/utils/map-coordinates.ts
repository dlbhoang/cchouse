// shortcut: link nhúng Google không cần key (không chính thức); nếu Google chặn thì chuyển sang Maps Embed API có key.
export const googleMapEmbedUrl = (q: string, zoom = 17) =>
  `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${zoom}&output=embed`;

// Có toạ độ thì nhúng Google Maps; chỉ còn PlaceId cũ của Goong thì nhúng Goong.
export const mapEmbedUrl = (placeId?: string | null, lat?: number | string | null, lng?: number | string | null) => {
  const c = { Lat: lat == null || lat === "" ? null : Number(lat), Lng: lng == null || lng === "" ? null : Number(lng) };
  if (hasMapCoordinates(c)) return googleMapEmbedUrl(`${c.Lat},${c.Lng}`);
  if (placeId && !placeId.startsWith("osm:")) return `https://maps.goong.io/?pid=${placeId}`;
  return undefined;
};

export const hasMapCoordinates = (address?: {
  Lat?: number | null;
  Lng?: number | null;
}): address is { Lat: number; Lng: number } => {
  const lat = address?.Lat;
  const lng = address?.Lng;
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180 &&
    (lat !== 0 || lng !== 0)
  );
};
