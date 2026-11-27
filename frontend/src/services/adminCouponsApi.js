const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
export const couponMoneyLimit = 999999999999;
export const couponIntegerLimit = 2147483647;

export class AdminCouponApiError extends Error {
  constructor(message, status = 0, fieldErrors = {}) {
    super(message); this.name = 'AdminCouponApiError'; this.status = status; this.fieldErrors = fieldErrors;
  }
}

// SQL datetime2 values are UTC, including responses without a timezone suffix.
export function couponDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(value)) return new Date(NaN);
  return new Date(/(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : `${value}Z`);
}

function normalizeCoupon(data) {
  const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
  if (!data || !integer(data.id, 1, Number.MAX_SAFE_INTEGER) || typeof data.code !== 'string' || !data.code.trim() || data.code.length > 40
    || (data.description != null && (typeof data.description !== 'string' || data.description.length > 255))
    || !['fixed', 'percent'].includes(data.discountType) || !integer(data.discountValue, 1, data.discountType === 'percent' ? 100 : couponIntegerLimit)
    || !integer(data.minOrderAmount, 0, couponMoneyLimit) || (data.maxDiscountAmount != null && !integer(data.maxDiscountAmount, 0, couponMoneyLimit))
    || (data.usageLimit != null && !integer(data.usageLimit, 1, couponIntegerLimit)) || typeof data.isActive !== 'boolean'
    || !Number.isFinite(couponDate(data.startsAt).getTime()) || !Number.isFinite(couponDate(data.expiresAt).getTime())
    || couponDate(data.expiresAt) <= couponDate(data.startsAt)) {
    throw new AdminCouponApiError('Dữ liệu phiếu giảm giá chưa hợp lệ. Vui lòng tải lại.');
  }
  return { ...data, startsAt: couponDate(data.startsAt).toISOString(), expiresAt: couponDate(data.expiresAt).toISOString() };
}

async function request(token, path = '', { method = 'GET', body, signal } = {}) {
  const requestSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000);
  let response, payload;
  try {
    response = await fetch(`${apiBaseUrl}/admin/coupons${path}`, {
      method, signal: requestSignal, cache: 'no-store',
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    payload = response.status === 204 ? null : await response.json().catch(error => { if (requestSignal.aborted) throw error; return null; });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AdminCouponApiError('Không thể kết nối đến máy chủ. Vui lòng tải lại danh sách để kiểm tra kết quả trước khi thử lại.');
  }
  if (!response.ok) {
    const fieldErrors = {};
    for (const [key, messages] of Object.entries(payload?.errors ?? {})) {
      const name = key.split('.').at(-1);
      fieldErrors[name.charAt(0).toLowerCase() + name.slice(1)] = Array.isArray(messages) ? messages.join(' ') : String(messages);
    }
    const message = response.status === 401 ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
      : response.status === 403 ? 'Chỉ quản trị viên mới được quản lý phiếu giảm giá.'
        : response.status < 500 && typeof payload?.message === 'string' ? payload.message
          : Object.values(fieldErrors)[0] || 'Chưa thể xử lý phiếu giảm giá. Vui lòng tải lại danh sách trước khi thử lại.';
    throw new AdminCouponApiError(message, response.status, fieldErrors);
  }
  if (method === 'DELETE') {
    if (response.status !== 204) throw new AdminCouponApiError('Chưa xác nhận được kết quả xóa. Vui lòng tải lại danh sách.');
    return null;
  }
  if (method === 'GET') {
    if (!Array.isArray(payload)) throw new AdminCouponApiError('Dữ liệu danh sách phiếu giảm giá chưa hợp lệ.');
    const items = payload.map(normalizeCoupon);
    if (new Set(items.map(item => item.id)).size !== items.length) throw new AdminCouponApiError('Danh sách phiếu giảm giá có dữ liệu trùng. Vui lòng tải lại.');
    return items;
  }
  return normalizeCoupon(payload);
}

export const listAdminCoupons = (token, signal) => request(token, '', { signal });
export const createAdminCoupon = (token, values, signal) => request(token, '', { method: 'POST', body: values, signal });
export const updateAdminCoupon = (token, id, values, signal) => request(token, `/${encodeURIComponent(id)}`, { method: 'PUT', body: values, signal });
export const deleteAdminCoupon = (token, id, signal) => request(token, `/${encodeURIComponent(id)}`, { method: 'DELETE', signal });

export function couponPayload(coupon) {
  return Object.fromEntries(['code', 'description', 'discountType', 'discountValue', 'minOrderAmount', 'maxDiscountAmount',
    'startsAt', 'expiresAt', 'usageLimit', 'isActive'].map(key => [key, coupon[key]]));
}
