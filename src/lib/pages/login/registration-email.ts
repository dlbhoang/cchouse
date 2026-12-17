export const emailDomains = ["@gmail.com", "@cchouse.vn"];

/** Ghép phần tên với đuôi đã chọn; người dùng gõ sẵn cả địa chỉ thì giữ nguyên. */
export const registrationEmail = (email: string, domain = "@gmail.com") =>
  email.includes("@") ? email.trim() : `${email.trim()}${domain}`;

/** Tách lại địa chỉ đầy đủ thành ô tên + ô đuôi; đuôi lạ thì để nguyên trong ô tên. */
export const splitEmail = (email: string) => {
  const domain = emailDomains.find((item) => email.toLowerCase().endsWith(item));
  return domain ? { Email: email.slice(0, -domain.length), EmailExt: domain } : { Email: email };
};
