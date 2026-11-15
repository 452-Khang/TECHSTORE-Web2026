const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class AdminApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
  }
}

// AI-assisted [AI-07]: Xác nhận quyền bằng endpoint đã có của BackendApi.
export async function getAdminDashboard(token, signal) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}/admin/dashboard`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new AdminApiError(error.name === 'TimeoutError'
      ? 'Kết nối mất quá nhiều thời gian. Vui lòng thử lại.'
      : 'Không thể kết nối đến máy chủ. Vui lòng thử lại.');
  }

  if (response.status === 401) {
    throw new AdminApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
  }
  if (response.status === 403) {
    throw new AdminApiError('Tài khoản của bạn không có quyền truy cập trang quản trị.', 403);
  }
  if (!response.ok) {
    throw new AdminApiError('Chưa thể tải trang quản trị. Vui lòng thử lại.', response.status);
  }

  const data = await response.json().catch(() => null);
  if (typeof data?.message !== 'string' || typeof data?.adminName !== 'string' || !data.adminName.trim()) {
    throw new AdminApiError('Phản hồi từ máy chủ chưa hợp lệ. Vui lòng thử lại.');
  }
  return data;
}
