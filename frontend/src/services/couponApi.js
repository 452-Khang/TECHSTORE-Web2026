export const couponStorageKey = 'techstore.coupon';
const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class CouponApiError extends Error {
  constructor(message, status = 0) { super(message); this.name = 'CouponApiError'; this.status = status; }
}

export async function checkCoupon(code, subtotal, signal) {
  code = code.trim().toUpperCase();
  if (!code || code.length > 40 || !Number.isFinite(subtotal) || subtotal < 0) {
    throw new CouponApiError('Vui lòng nhập mã giảm giá hợp lệ (tối đa 40 ký tự).', 400);
  }
  const requestSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000);
  let response, payload;
  try {
    response = await fetch(`${apiBaseUrl}/coupons/check`, {
      method: 'POST', signal: requestSignal,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal }),
    });
    payload = await response.json().catch(error => { if (requestSignal.aborted) throw error; return null; });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new CouponApiError('Không thể kiểm tra mã giảm giá. Vui lòng kiểm tra kết nối và thử lại.');
  }
  if (!response.ok) {
    const message = payload?.message || Object.values(payload?.errors ?? {}).flat().find(value => typeof value === 'string');
    throw new CouponApiError(response.status < 500 && message ? message : 'Chưa thể kiểm tra mã giảm giá. Vui lòng thử lại.', response.status);
  }
  const data = payload?.data ?? payload;
  if (data?.code !== code || !Number.isFinite(data.discountAmount) || data.discountAmount < 0 || data.discountAmount > subtotal
    || !Number.isFinite(data.totalAmount) || data.totalAmount < 0 || Math.abs(subtotal - data.discountAmount - data.totalAmount) > .005) {
    throw new CouponApiError('Kết quả kiểm tra mã giảm giá chưa hợp lệ. Vui lòng thử lại.');
  }
  return { code: data.code, discountAmount: data.discountAmount, totalAmount: data.totalAmount };
}

export function saveCouponCode(code) {
  try {
    if (code) sessionStorage.setItem(couponStorageKey, code);
    else sessionStorage.removeItem(couponStorageKey);
  } catch { /* The current page still works when browser storage is unavailable. */ }
}

export function readCouponCode() {
  try { return (sessionStorage.getItem(couponStorageKey) || '').trim().toUpperCase().slice(0, 40); }
  catch { return ''; }
}
