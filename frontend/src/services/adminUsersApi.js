const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class UserApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'UserApiError';
    this.status = status;
  }
}

async function requestUsers(path, token, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}/admin/users${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
      cache: 'no-store',
    });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    throw new UserApiError(cause?.name === 'TimeoutError'
      ? 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.'
      : 'Không thể kết nối đến máy chủ. Vui lòng thử lại.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = response.status === 401
      ? 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.'
      : response.status === 403
        ? 'Chỉ quản trị viên mới được quản lý người dùng.'
        : (typeof data?.message === 'string' && data.message) || 'Không thể xử lý yêu cầu. Vui lòng thử lại.';
    throw new UserApiError(message, response.status);
  }
  if (!data || typeof data !== 'object') {
    throw new UserApiError('Phản hồi từ máy chủ không hợp lệ. Vui lòng thử lại.');
  }
  return data;
}

export function listAdminUsers(token, { email = '', page = 1, pageSize = 10 } = {}, signal) {
  const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (email.trim()) query.set('email', email.trim());
  return requestUsers(`?${query}`, token, { signal });
}

export function setAdminUserStatus(token, id, isActive, signal) {
  return requestUsers(`/${id}/status`, token, { method: 'PATCH', body: { isActive }, signal });
}
