import { normalizeVietnamesePhoneNumber } from "@/lib/components/shared/MyFormItem/MultiplePhoneNumber/phone-validation";

/** Mỗi người liên hệ lưu dạng "Tên - SĐT"; được phép chỉ có tên. API kiểm tra cùng quy tắc (InvestorContact.cs). */
export const splitContact = (contact: string) => {
  const match = contact.trim().match(/^(.*) - ([\d\s.+]+)$/);
  return match ? { name: match[1].trim(), phone: match[2].trim() } : { name: contact.trim(), phone: "" };
};

/** Đọc chữ người dùng gõ, kể cả khi quên dấu gạch: "Chị Liên 0396 378 348". */
export const parseContact = (text: string): { contact?: string; error?: string } => {
  const input = text.trim();
  const match = input.match(/^(.*?)(\s*[-–:]\s*|\s+)(\+?\d[\d\s.]*)$/);
  // Tên có thể kết thúc bằng số ("Novaland 2"): chỉ coi là SĐT khi có dấu gạch hoặc đủ dài.
  const isPhone = match && (/[-–:]/.test(match[2]) || match[3].replace(/\D/g, "").length >= 9);
  const name = (isPhone ? match[1] : input).trim();
  const phone = isPhone ? normalizeVietnamesePhoneNumber(match[3]) : "";

  if (!name || /^[\d\s.+-]+$/.test(name)) return { error: "Nhập tên trước số điện thoại, ví dụ: Anh Duy - 0767593456." };
  if (name.includes("|") || name.length > 150) return { error: "Tên không hợp lệ." };
  if (isPhone && !/^(0\d{9,10}|1[89]00\d{4,6})$/.test(phone)) return { error: "Số điện thoại không hợp lệ." };
  return { contact: phone ? `${name} - ${phone}` : name };
};

export const groupContacts = (contacts: string[] = []) => {
  const groups = new Map<string, string[]>();
  for (const contact of contacts) {
    const { name, phone } = splitContact(contact);
    groups.set(name, [...(groups.get(name) ?? []), ...(phone ? [phone] : [])]);
  }
  return [...groups].map(([name, phones]) => ({ name, phones }));
};

export const maskPhone = (phone: string) => `${phone.slice(0, -3)}***`;
