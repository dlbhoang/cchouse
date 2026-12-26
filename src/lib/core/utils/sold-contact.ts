import { getValidVietnameseMobileNumbers } from "@/lib/components/shared/MyFormItem/MultiplePhoneNumber/phone-validation";

const SOLD = 2;
const SELLING = 1;

/** API che toàn bộ SĐT ("****") của BĐS đã giao dịch (kể cả khi đã chuyển sang Tạm ngưng...) với người không được xem; giao diện chỉ đọc theo. */
export const isSoldContactHidden = (prop: { CustomerPhone?: string[] | string }) =>
  (prop.CustomerPhone?.toString() ?? "").startsWith("****");

/** `locked`: BĐS từng giao dịch, đang ở trạng thái khác nhưng vẫn giữ số cũ (API chi tiết trả NeedsNewPhone). */
export const needsNewPhone = (from: number, to?: number, locked = false) =>
  Number(to) === SELLING && (locked || Number(from) === SOLD);

/** SĐT mới hợp lệ đã chuẩn hoá; undefined khi sai định dạng hoặc trùng số cũ (số cũ bị che thì backend kiểm tra). */
export const parseNewPhone = (input: string, oldPhones?: string[] | string) => {
  const [phone] = getValidVietnameseMobileNumbers([input]);
  const old = getValidVietnameseMobileNumbers((oldPhones?.toString() ?? "").split(","));
  return phone && !old.includes(phone) ? phone : undefined;
};
