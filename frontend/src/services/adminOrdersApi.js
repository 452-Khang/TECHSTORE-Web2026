const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class AdminOrdersApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'AdminOrdersApiError';
    this.status = status;
  }
}

async function request(path, token, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AdminOrdersApiError('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
  }

  const payload = await response.json().catch(() => null);
  if (response.status === 401) throw new AdminOrdersApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
  if (response.status === 403) throw new AdminOrdersApiError('Tài khoản của bạn không có quyền quản lý đơn hàng.', 403);
  if (!response.ok || payload?.success === false) {
    const firstError = payload?.errors ? Object.values(payload.errors).flat()[0] : null;
    throw new AdminOrdersApiError(payload?.message || firstError || 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.', response.status);
  }
  return payload.data;
}

export function getAdminOrders(token, { status = '', q = '', page = 1 } = {}, signal) {
  const params = new URLSearchParams({ page: String(page), pageSize: '10' });
  if (status) params.set('status', status);
  if (q.trim()) params.set('q', q.trim());
  return request(`/admin/orders?${params}`, token, { signal });
}

export const getAdminOrderSummary = (token, signal) => request('/admin/orders/summary', token, { signal });

export const updateAdminOrderStatus = (token, id, status) =>
  request(`/admin/orders/${id}/status`, token, { method: 'PUT', body: { status } });

export const confirmAdminCodPayment = (token, id) =>
  request(`/admin/orders/${id}/cod-payment`, token, { method: 'PUT' });
