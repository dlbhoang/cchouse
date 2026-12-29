type NamedType = { Id: number; Name: string; IsActive?: boolean };
type UnitType = { Value: number | string; Name: string };
export type TypeOption = { value: string; label: string; disabled?: boolean; children?: TypeOption[] };

const UNIT_GROUP = "chung-cu";
// Nhà phố, Biệt thự trong EApartmentUnitType thuộc danh sách nhà ở.
const NOT_APARTMENT = [5, 6];

// Danh mục máy chủ phẳng, chưa có nhóm, nên xếp theo tên. Thứ tự là thứ tự xét: "Nhà phố (đất trống)" là đất, "Nhà hàng" không phải nhà ở.
const MATCHERS: [string, RegExp][] = [
  ["dat", /đất/],
  ["kho-xuong", /(^|\s)kho(\s|$)|xưởng/],
  ["benh-vien", /bệnh viện/],
  ["phong-kham", /phòng khám/],
  ["truong-hoc", /trường/],
  ["thuong-mai", /t(òa|oà) nhà|building|mặt bằng|nhà hàng|khách sạn|văn phòng/],
  ["nha-o", /nhà|biệt thự|villa|shophouse/],
];

const GROUPS: [string, string][] = [
  ["nha-o", "Nhà ở (thấp tầng)"],
  ["dat", "Đất"],
  ["thuong-mai", "Thương mại & văn phòng"],
  ["kho-xuong", "Kho & Nhà xưởng"],
  ["benh-vien", "Bệnh viện"],
  ["phong-kham", "Phòng khám"],
  ["truong-hoc", "Trường học"],
  ["khac", "Khác"],
];

const groupOf = (name: string) => {
  const text = name.normalize("NFC").toLocaleLowerCase("vi");
  return MATCHERS.find(([, pattern]) => pattern.test(text))?.[0] ?? "khac";
};

/** Cây loại BĐS theo Figma. Khoá "u…" là loại căn hộ, "p…" là loại BĐS; hai danh mục trùng số nên phải có tiền tố. */
export const buildTypeTree = (propTypes: NamedType[], unitTypes: UnitType[]): TypeOption[] => [
  {
    value: UNIT_GROUP,
    label: "Chung cư",
    children: unitTypes
      .filter((e) => !NOT_APARTMENT.includes(Number(e.Value)))
      .map((e) => ({ value: `u${e.Value}`, label: e.Name })),
  },
  ...GROUPS.flatMap(([value, label]): TypeOption[] => {
    const children = propTypes
      .filter((e) => groupOf(e.Name) === value)
      .map((e) => ({ value: `p${e.Id}`, label: e.Name, disabled: e.IsActive === false }));
    if (children.length === 0) return [];
    // Nhóm chỉ có đúng một loại trùng tên (Bệnh viện, Trường học…) thì không cần cấp hai.
    return children.length === 1 && value !== "khac" && children[0].label.toLocaleLowerCase("vi") === label.toLocaleLowerCase("vi")
      ? children
      : [{ value, label, children }];
  }),
];

/** Đường dẫn trong cây của các mã đang lọc. */
export const toPaths = (tree: TypeOption[], ids: (number | string)[], isUnit: boolean) =>
  ids.flatMap((id) => {
    const key = `${isUnit ? "u" : "p"}${id}`;
    const group = tree.find((e) => e.value === key || e.children?.some((child) => child.value === key));
    return group ? [group.value === key ? [key] : [group.value, key]] : [];
  });

/** Tách lựa chọn thành loại căn hộ và loại BĐS; chọn cả nhóm nghĩa là mọi loại đang bật trong nhóm. */
export const splitPaths = (tree: TypeOption[], paths: (string | number)[][]) => {
  const keys = paths.flatMap((path) => {
    const node = tree.find((e) => e.value === path[0]);
    return path.length === 1 && node?.children
      ? node.children.filter((e) => !e.disabled).map((e) => e.value)
      : [String(path[path.length - 1])];
  });
  const ids = (prefix: string) => keys.filter((key) => key.startsWith(prefix)).map((key) => Number(key.slice(1)));
  return { unitIds: ids("u"), propIds: ids("p") };
};
