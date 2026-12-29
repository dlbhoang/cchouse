import { AppRoutes } from '@/lib/core/configs/appRoutes';
import CheckPermission from '@/services/auth/common';
import { navigationData } from './navigation-data';

const DASHBOARD_PERMISSION = 9; // APIPermission.dashboard

/** Mở thẳng bằng link cũng theo đúng menu; API vẫn là nơi chặn thật. */
export function canOpenPage(
  pathname: string,
  roleId: number,
  permission: number
): boolean {
  if (pathname === AppRoutes.dashboard.url)
    return CheckPermission(permission, DASHBOARD_PERMISSION);
  // Vai trò tự tạo có thể có quyền mà menu chưa hiện nên không chặn; Văn bản có link cho mọi người.
  if (permission !== 0 || pathname === AppRoutes.document.url) return true;

  return !navigationData.some((group) =>
    group.items?.some((item) => {
      const roles = item.acceptedRoles ?? group.acceptedRoles;
      return item.url === pathname && roles && !roles.includes(roleId);
    })
  );
}
