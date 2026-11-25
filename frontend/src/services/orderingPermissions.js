export const adminOrderMessage = 'Tài khoản quản trị không được phép đặt hàng.';

export function isAdminSession(session) {
  return session?.user?.role?.toLowerCase() === 'admin';
}
