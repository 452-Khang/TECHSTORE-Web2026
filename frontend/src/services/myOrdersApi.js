import { clearAuthSession } from './authSession.js';
const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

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
      cache: 'no-store',
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new MyOrdersApiError('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
  }
  const payload = await response.json().catch(() => null);
  if (response.status === 401) { clearAuthSession(token); throw new MyOrdersApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401); }
  if (!response.ok || payload?.success === false) {
    throw new MyOrdersApiError(payload?.message || 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.', response.status);
  }
  return payload.data;
}

export const getMyOrders = (token, signal) => request('/my-orders', token, { signal });
export const getMyOrder = async (token, id, signal) => {
  const order = await request(`/my-orders/${encodeURIComponent(id)}`, token, { signal });
  if (!order || !Number.isSafeInteger(order.id) || String(order.id) !== String(id) || !Array.isArray(order.items)
    || !Number.isFinite(order.totalAmount) || order.totalAmount < 0
    || !['COD', 'VNPAY', 'MOMO'].includes(order.paymentMethod)
    || !['unpaid', 'pending', 'paid', 'failed'].includes(order.paymentStatus))
    throw new MyOrdersApiError('Dữ liệu đơn hàng chưa hợp lệ. Vui lòng tải lại.');
  return order;
};
export const cancelMyOrder = (token, id, signal) => request(`/my-orders/${encodeURIComponent(id)}/cancel`, token, { method: 'POST', signal });
