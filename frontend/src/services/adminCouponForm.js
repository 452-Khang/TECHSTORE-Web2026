import { couponDate, couponIntegerLimit, couponMoneyLimit } from './adminCouponsApi.js';

export const couponStatuses = {
  active: 'Đang áp dụng', upcoming: 'Chưa bắt đầu', expired: 'Đã hết hạn', inactive: 'Đã tắt',
};
export function couponStatus(coupon, now = Date.now()) {
  if (!coupon.isActive) return 'inactive';
  if (couponDate(coupon.expiresAt).getTime() < now) return 'expired';
  if (couponDate(coupon.startsAt).getTime() > now) return 'upcoming';
  return 'active';
}

export function localCouponDate(value) {
  const date = couponDate(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
}

export function newCouponForm(coupon) {
  if (coupon) return { ...coupon, description: coupon.description ?? '', discountValue: String(coupon.discountValue),
    minOrderAmount: String(coupon.minOrderAmount), maxDiscountAmount: coupon.maxDiscountAmount == null ? '' : String(coupon.maxDiscountAmount),
    usageLimit: coupon.usageLimit == null ? '' : String(coupon.usageLimit), startsAt: localCouponDate(coupon.startsAt), expiresAt: localCouponDate(coupon.expiresAt) };
  const now = Date.now();
  return { code: '', description: '', discountType: 'percent', discountValue: '', minOrderAmount: '0', maxDiscountAmount: '',
    startsAt: localCouponDate(new Date(now).toISOString()), expiresAt: localCouponDate(new Date(now + 30 * 86400000).toISOString()),
    usageLimit: '', isActive: true };
}

export function validateCouponForm(form) {
  const errors = {};
  if (!form.code.trim() || form.code.trim().length > 40) errors.code = 'Nhập mã giảm giá từ 1 đến 40 ký tự.';
  if (form.description.trim().length > 255) errors.description = 'Mô tả tối đa 255 ký tự.';
  if (!['percent', 'fixed'].includes(form.discountType)) errors.discountType = 'Chọn loại giảm giá hợp lệ.';
  const checkInteger = (name, min, max, optional, message) => {
    const value = String(form[name]).trim();
    if (optional && value === '') return;
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < min || Number(value) > max) errors[name] = message;
  };
  checkInteger('discountValue', 1, form.discountType === 'percent' ? 100 : couponIntegerLimit, false,
    form.discountType === 'percent' ? 'Mức giảm phải là số nguyên từ 1 đến 100%.' : 'Mức giảm phải từ 1 đến 2.147.483.647đ, không có phần lẻ.');
  checkInteger('minOrderAmount', 0, couponMoneyLimit, false, 'Giá trị đơn tối thiểu phải là số nguyên từ 0 đến 999.999.999.999đ.');
  checkInteger('maxDiscountAmount', 0, couponMoneyLimit, true, 'Mức giảm tối đa phải là số nguyên từ 0 đến 999.999.999.999đ.');
  checkInteger('usageLimit', 1, couponIntegerLimit, true, 'Giới hạn sử dụng phải là số nguyên từ 1 đến 2.147.483.647.');
  for (const name of ['startsAt', 'expiresAt']) {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(form[name]) || Number(form[name].slice(0, 4)) < 1
      || !Number.isFinite(new Date(form[name]).getTime())) errors[name] = 'Nhập ngày và giờ hợp lệ.';
  }
  if (!errors.startsAt && !errors.expiresAt && new Date(form.expiresAt) <= new Date(form.startsAt)) errors.expiresAt = 'Thời gian kết thúc phải sau thời gian bắt đầu.';
  return errors;
}

export function couponFormPayload(form, original = null) {
  const date = name => original && form[name] === localCouponDate(original[name]) ? original[name] : new Date(form[name]).toISOString();
  return { code: form.code.trim().toUpperCase(), description: form.description.trim() || null,
    discountType: form.discountType, discountValue: Number(form.discountValue), minOrderAmount: Number(form.minOrderAmount),
    maxDiscountAmount: form.maxDiscountAmount.trim() === '' ? null : Number(form.maxDiscountAmount),
    usageLimit: form.usageLimit.trim() === '' ? null : Number(form.usageLimit),
    startsAt: date('startsAt'), expiresAt: date('expiresAt'), isActive: form.isActive };
}
