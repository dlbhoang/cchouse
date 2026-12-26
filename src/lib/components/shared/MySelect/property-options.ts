// Mục hay dùng phải nằm trên cùng.
export const hcmFirst = <T extends { Name: string }>(items: T[]) =>
  [...items].sort((a, b) => Number(b.Name.includes("Hồ Chí Minh")) - Number(a.Name.includes("Hồ Chí Minh")));

export const sortDistricts = <T extends { Name: string }>(items: T[]) => {
  const rank = (name: string) => (/^(Quận )?\d+$/.test(name.trim()) ? 0 : 1);
  return [...items].sort((a, b) => rank(a.Name) - rank(b.Name) || a.Name.localeCompare(b.Name, "vi", { numeric: true }));
};

export const needsPropName = (typeName?: string) =>
  /chung cư|tòa nhà|toà nhà|khách sạn|nhà hàng/i.test(typeName?.normalize("NFC") ?? "");
