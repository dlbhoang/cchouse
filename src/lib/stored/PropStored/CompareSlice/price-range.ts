const TOLERANCE = 0.1;

/** Giá mới phải lệch không quá 10% so với từng BĐS đã chọn. Tin "Thoả thuận" (giá 0) không có giá để đối chiếu nên không ghép được. */
export const isComparablePrice = (price: number, selected: number[]) =>
  selected.every((base) => price > 0 && base > 0 && Math.abs(price - base) <= base * TOLERANCE + 1e-9);
