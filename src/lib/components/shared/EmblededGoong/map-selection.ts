export const hasSelectedCoordinates = (placeId: unknown, lat: unknown, lng: unknown) => {
  if (typeof placeId !== "string" || !placeId.trim() || lat == null || lng == null || String(lat).trim() === "" || String(lng).trim() === "") return false;
  const latitude = Number(lat);
  const longitude = Number(lng);
  return Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
};
