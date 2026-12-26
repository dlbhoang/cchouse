import { redirect } from 'next/navigation';
import AdminSessionsPage from '@/lib/pages/config/sessions';
import { auth } from '@/services/auth/auth';
import CheckPermission from '@/services/auth/common';

export const metadata = { title: 'Tài khoản đang đăng nhập' };
export default async function Page() {
  const session = await auth();
  if (
    !session?.user ||
    !CheckPermission(Number(session.user.Permission ?? 0), 2)
  )
    redirect('/admin');
  return <AdminSessionsPage />;
}
