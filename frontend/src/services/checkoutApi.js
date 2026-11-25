import { clearAuthSession } from './authSession.js';
import { cartChanged } from './cartApi.js';
import { adminOrderMessage } from './orderingPermissions.js';
const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
export const paymentMethodLabel = {
  COD: 'Thanh toán khi nhận hàng (COD)',
  VNPAY: 'Thanh toán qua VNPAY',
  MOMO: 'Ví MoMo',
};
export const paymentGatewayLabel = { VNPAY: 'VNPAY', MOMO: 'MoMo' };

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
export async function getPaymentMethods(signal) {
  const requestSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000);
  let data;
  try {
    const response = await fetch(`${apiBaseUrl}/payments/methods`, { signal: requestSignal, cache: 'no-store', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error();
    data = await response.json();
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new CheckoutApiError('Chưa tải được phương thức thanh toán online. Bạn có thể thử lại hoặc chọn COD.');
  }
  if (typeof data?.vnpay !== 'boolean' || typeof data?.momo !== 'boolean'
    || !Number.isFinite(data.minimumVnpayAmount) || data.minimumVnpayAmount < 1
    || !Number.isFinite(data.minimumMomoAmount) || data.minimumMomoAmount < 1
    || !Number.isFinite(data.maximumMomoAmount) || data.maximumMomoAmount < data.minimumMomoAmount)
    throw new CheckoutApiError('Dữ liệu phương thức thanh toán chưa hợp lệ. Vui lòng thử lại.');
  return data;
}

async function postCheckout(path, body, message, signal, token, timeout = 15000) {
  let response, data;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(timeout)]) : AbortSignal.timeout(timeout),
    });
    data = await response.json().catch(() => null);
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new CheckoutApiError(message);
  }
  if (token && response.status === 401) {
    clearAuthSession(token);
    throw new CheckoutApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
  }
  if (!response.ok || !data) throw new CheckoutApiError(data?.message || message, response.status);
  return data;
}

export async function createPaymentUrl(token, orderId, signal, method = 'VNPAY') {
  if (!['VNPAY', 'MOMO'].includes(method) || !Number.isSafeInteger(orderId) || orderId < 1)
    throw new CheckoutApiError('Yêu cầu thanh toán chưa hợp lệ.');
  const momo = method === 'MOMO';
  const message = `Chưa thể mở trang thanh toán ${paymentGatewayLabel[method]}. Vui lòng thử lại.`;
  const data = await postCheckout(momo ? '/payments/momo/create-url' : '/payments/create-url',
    { orderId }, message, signal, token, momo ? 45000 : 15000);
  let url;
  try { url = new URL(data.url); } catch { throw new CheckoutApiError(message); }
  const host = momo ? 'test-payment.momo.vn' : 'sandbox.vnpayment.vn';
  if (url.protocol !== 'https:' || url.hostname !== host || url.port || url.username || url.password
    || (!momo && url.pathname !== '/paymentv2/vpcpay.html')) throw new CheckoutApiError(message);
  return url.href;
}

export const refreshMomoPayment = (token, orderId, signal) => postCheckout('/payments/momo/status', { orderId },
  'Chưa thể kiểm tra giao dịch MoMo. Vui lòng thử lại.', signal, token, 45000);

export function refreshPaymentStatus(token, orderId, method, signal) {
  if (!['VNPAY', 'MOMO'].includes(method) || !Number.isSafeInteger(orderId) || orderId < 1)
    throw new CheckoutApiError('Yêu cầu kiểm tra thanh toán chưa hợp lệ.');
  return postCheckout(method === 'MOMO' ? '/payments/momo/status' : '/payments/vnpay/status', { orderId },
    `Chưa thể kiểm tra giao dịch ${paymentGatewayLabel[method]}. Vui lòng thử lại.`, signal, token, 45000);
}

export async function placeOrder(token, shipping, expectedTotal, signal, { paymentMethod: selectedMethod, coupon } = {}) {
  const errors = validateShipping(shipping);
  if (Object.keys(errors).length) throw new CheckoutApiError('Vui lòng kiểm tra thông tin nhận hàng.', 400, errors);
  const requestedMethod = selectedMethod ?? shipping.paymentMethod;
  const paymentMethod = ['COD', 'MOMO', 'VNPAY'].includes(requestedMethod) ? requestedMethod : 'COD';
  const couponCode = coupon?.code ?? shipping.couponCode?.trim().toUpperCase();
  const requestSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000);
  let response, payload;
  const uncertain = () => new CheckoutApiError('Chưa xác định được kết quả đặt hàng. Vui lòng kiểm tra Đơn hàng của tôi và tải lại giỏ hàng trước khi đặt tiếp.', 0, {}, true);
  try {
    response = await fetch(`${apiBaseUrl}/orders`, {
      method: 'POST', signal: requestSignal,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ receiverName: shipping.receiverName, receiverPhone: shipping.receiverPhone,
        shippingAddress: shipping.shippingAddress, paymentMethod, expectedTotal,
        ...(couponCode && { couponCode }), ...(coupon && { expectedDiscount: coupon.discountAmount }) }),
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
  if (!order || !Number.isSafeInteger(order.id) || order.id < 1 || !Number.isFinite(order.totalAmount) || order.totalAmount < 0
    || !Array.isArray(order.items) || !order.items.length || order.paymentMethod !== paymentMethod
    || (order.couponCode || '') !== (couponCode || '')
    || ['receiverName', 'receiverPhone', 'shippingAddress'].some(field => typeof order[field] !== 'string')
    || order.items.some(item => !Number.isSafeInteger(item?.quantity) || item.quantity < 1 || !Number.isFinite(item.unitPrice) || item.unitPrice < 0)) throw uncertain();

  const subtotal = order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  if (!Number.isFinite(discountAmount) || discountAmount < 0 || discountAmount > subtotal
    || (coupon && Math.abs(discountAmount - coupon.discountAmount) > .005)
    || (!couponCode && discountAmount !== 0)
    || (order.subtotal != null && (!Number.isFinite(order.subtotal) || Math.abs(order.subtotal - subtotal) > .005))
    || (expectedTotal != null && Math.abs(expectedTotal - order.totalAmount) > .005)
    || Math.abs(subtotal - discountAmount - order.totalAmount) > .005) throw uncertain();
  cartChanged();
  return order;
}
