import Link from "next/link";
import { useSession } from "next-auth/react";

import { AppRoutes } from "@/lib/core/configs/appRoutes";
import CheckPermission from "@/services/auth/common";

/** Tên nhân viên; ai được quản lý nhân viên thì bấm vào sang hồ sơ (xem, sửa). */
export default function StaffLink({ id, name }: { id?: number; name?: string }) {
  const { data: session } = useSession();
  const canOpen = CheckPermission(Number(session?.user?.Permission ?? 0), 2);

  if (!id || !name || !canOpen) return <>{name || "—"}</>;
  return <Link href={`${AppRoutes.userAdmin.url}/${id}`} style={{ textDecoration: "underline" }}>{name}</Link>;
}
