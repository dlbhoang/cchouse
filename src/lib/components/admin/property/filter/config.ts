export const HIDDEN_FIELDS = [
  'PropertyId',
  'TransType',
  'Location',
  'LocationFeature',
  'ProvinceId',
  'DistrictId',
  'WardId',
  'StreetId',
  'AddressNumber',
  'PriceFrm',
  'PriceTo',
  'AreaFrm',
  'AreaTo',
] as const;

/** Ô lọc có nghĩa giống nhau ở danh sách nhà đất và danh sách căn hộ. */
export const SHARED_FIELDS = [
  'TransType',
  'Status',
  'search',
  'ProvinceId',
  'DistrictId',
  'WardId',
  'StreetId',
  'Location',
  'PriceFrm',
  'PriceTo',
  'AreaFrm',
  'AreaTo',
  'Direction',
] as const;

export const COL_STYLE = {
  xs: 12,
  lg: 6,
  xl: 4,
} as const;
