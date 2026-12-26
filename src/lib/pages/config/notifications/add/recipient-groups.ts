export type RecipientStaff = { Id?: number; Name: string; Position?: string; RoleName?: string; Department?: string };

/** Chức danh; nhiều hồ sơ chưa nhập nên lấy tạm tên vai trò. */
export const titleOf = (person: RecipientStaff) => person.Position?.trim() || person.RoleName;

export const departmentOf = (person: RecipientStaff) => person.Department?.trim() || "Khác";

/** Lọc theo phòng ban đang chọn và từ khoá (tên, chức danh, phòng ban), rồi gom theo phòng ban. */
export const groupStaff = <T extends RecipientStaff>(staff: T[], keyword: string, department?: string) => {
  const text = keyword.trim().toLocaleLowerCase("vi");
  const groups = new Map<string, T[]>();
  for (const person of staff) {
    const name = departmentOf(person);
    if (department && name !== department) continue;
    if (text && ![person.Name, titleOf(person), name].some((value) => value?.toLocaleLowerCase("vi").includes(text))) continue;
    groups.set(name, [...(groups.get(name) ?? []), person]);
  }
  return [...groups];
};
