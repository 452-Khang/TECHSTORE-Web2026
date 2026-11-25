import { clearAuthSession } from './authSession.js';
import { cartChanged } from './cartApi.js';
import { adminOrderMessage } from './orderingPermissions.js';
const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class CheckoutApiError extends Error {
  constructor(message, status = 0, fieldErrors = {}, uncertain = false) {
    super(message); this.name = 'CheckoutApiError'; this.status = status; this.fieldErrors = fieldErrors; this.uncertain = uncertain;
  }
}
export function validateShipping(values) {
  const errors = {};
  if (values.receiverName.length < 2 || values.receiverName.length > 100) errors.receiverName = 'Họ tên phải từ 2 đến 100 ký tự.';
  if (!/^(0[35789]\d{8}|\+84[35789]\d{8})$/.test(values.receiverPhone)) errors.receiverPhone = 'Nhập số di động Việt Nam hợp lệ, ví dụ 0901234567.';
  if (values.shippingAddress.length < 10 || values.shippingAddress.length > 255) errors.shippingAddress = 'Nhập địa chỉ đầy đủ từ 10 đến 255 ký tự.';
  return errors;
}
export async function placeOrder(token, shipping, expectedTotal, signal) {
  const errors = validateShipping(shipping);
  if (Object.keys(errors).length) throw new CheckoutApiError('Vui lòng kiểm tra thông tin nhận hàng.', 400, errors);
  const paymentMethod = ['COD', 'MOMO', 'VNPAY'].includes(shipping.paymentMethod) ? shipping.paymentMethod : 'COD';
  const requestSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000);
  let response, payload;
  const uncertain = () => new CheckoutApiError('Chưa xác định được kết quả đặt hàng. Vui lòng kiểm tra Đơn hàng của tôi và tải lại giỏ hàng trước khi đặt tiếp.', 0, {}, true);
  try {
    response = await fetch(`${apiBaseUrl}/orders`, {
      method: 'POST', signal: requestSignal,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ receiverName: shipping.receiverName, receiverPhone: shipping.receiverPhone,
        shippingAddress: shipping.shippingAddress, paymentMethod, expectedTotal,
        ...(shipping.couponCode?.trim() ? { couponCode: shipping.couponCode.trim().toUpperCase() } : {}) }),
    });
    payload = await response.json().catch(error => { if (requestSignal.aborted) throw error; return null; });
  } catch (error) { if (signal?.aborted) throw error; throw uncertain(); }
  if (response.status === 401) { clearAuthSession(token); throw new CheckoutApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401); }
  if (response.status === 403) throw new CheckoutApiError(payload?.message || adminOrderMessage, 403);
  if (!response.ok) {
    const fields = {};
    for (const [key, messages] of Object.entries(payload?.errors ?? {})) {
      const field = ['receiverName', 'receiverPhone', 'shippingAddress'].find(name => name.toLowerCase() === key.split('.').at(-1).toLowerCase());
      if (field && Array.isArray(messages)) fields[field] = messages.filter(message => typeof message === 'string').join(' ');
    }
    if (response.status >= 500) throw uncertain();
    throw new CheckoutApiError(payload?.message || Object.values(fields)[0] || 'Chưa thể đặt hàng. Vui lòng kiểm tra lại giỏ hàng.', response.status, fields);
  }
  const order = payload?.data ?? payload;
  const discountAmount = order?.discountAmount ?? 0;
  const subtotal = Array.isArray(order?.items) ? order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0) : NaN;
  if (!order || !Number.isSafeInteger(order.id) || order.id < 1 || !Number.isFinite(order.totalAmount) || order.totalAmount < 0
    || !Array.isArray(order.items) || !order.items.length || order.paymentMethod !== paymentMethod
    || ['receiverName', 'receiverPhone', 'shippingAddress'].some(field => typeof order[field] !== 'string')
    || order.items.some(item => !Number.isSafeInteger(item.quantity) || item.quantity < 1 || !Number.isFinite(item.unitPrice) || item.unitPrice < 0)
    || !Number.isFinite(discountAmount) || discountAmount < 0 || discountAmount > subtotal
    || (order.subtotal != null && (!Number.isFinite(order.subtotal) || Math.abs(order.subtotal - subtotal) > .005))
    || Math.abs(subtotal - discountAmount - order.totalAmount) > .005) throw uncertain();
  cartChanged();
  return order;
}
