const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class MyOrdersApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'MyOrdersApiError';
    this.status = status;
  }
}

async function request(path, token, { method = 'GET', signal } = {}) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new MyOrdersApiError('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
  }
  const payload = await response.json().catch(() => null);
  if (response.status === 401) throw new MyOrdersApiError('Vui lòng đăng nhập để xem đơn hàng.', 401);
  if (!response.ok || payload?.success === false) {
    throw new MyOrdersApiError(payload?.message || 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.', response.status);
  }
  return payload.data;
}

export const getMyOrders = (token, signal) => request('/my-orders', token, { signal });
export const getMyOrder = (token, id, signal) => request(`/my-orders/${encodeURIComponent(id)}`, token, { signal });
export const cancelMyOrder = (token, id) => request(`/my-orders/${encodeURIComponent(id)}/cancel`, token, { method: 'POST' });