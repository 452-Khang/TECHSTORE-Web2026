import assert from 'node:assert/strict';
import test from 'node:test';
import { AdminCouponApiError, couponDate, couponPayload, createAdminCoupon, deleteAdminCoupon, listAdminCoupons, updateAdminCoupon } from '../src/services/adminCouponsApi.js';
import { couponFormPayload, couponStatus, newCouponForm, validateCouponForm } from '../src/services/adminCouponForm.js';

const coupon = { id: 4, code: 'TECH50K', description: 'Ưu đãi đơn hàng', discountType: 'fixed', discountValue: 50000,
  minOrderAmount: 300000, maxDiscountAmount: null, startsAt: '2026-11-01T00:00:00Z', expiresAt: '2026-12-01T00:00:00Z', usageLimit: 100, isActive: true };

test('Admin coupon CRUD uses protected endpoints, complete values and soft-delete contract', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async (_url, options) => options.method === 'DELETE' ? new Response(null, { status: 204 })
    : Response.json(options.method === 'GET' ? [coupon] : coupon));
  assert.equal((await listAdminCoupons('admin-token'))[0].discountValue, 50000);
  const values = couponPayload(coupon);
  await createAdminCoupon('admin-token', values);
  await updateAdminCoupon('admin-token', 4, { ...values, isActive: false });
  await deleteAdminCoupon('admin-token', 4);
  assert.deepEqual(fetch.mock.calls.map(call => [call.arguments[0], call.arguments[1].method]), [
    ['/api/admin/coupons', 'GET'], ['/api/admin/coupons', 'POST'], ['/api/admin/coupons/4', 'PUT'], ['/api/admin/coupons/4', 'DELETE'],
  ]);
  for (const call of fetch.mock.calls) assert.equal(call.arguments[1].headers.Authorization, 'Bearer admin-token');
  assert.deepEqual(JSON.parse(fetch.mock.calls[2].arguments[1].body), { ...values, isActive: false });
  assert.equal(Object.hasOwn(values, 'id'), false);
});

test('Admin coupon errors distinguish permission, duplicate, validation and server failures', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ message: 'Mã giảm giá đã tồn tại.' }, { status: 409 }));
  await assert.rejects(createAdminCoupon('token', couponPayload(coupon)), error => error.status === 409 && /đã tồn tại/.test(error.message));
  fetch.mock.mockImplementation(async () => Response.json({ errors: { DiscountValue: ['Mức giảm phải từ 1 đến 100%.'] } }, { status: 400 }));
  await assert.rejects(updateAdminCoupon('token', 4, coupon), error => Boolean(error.fieldErrors.discountValue));
  for (const status of [401, 403, 500]) {
    fetch.mock.mockImplementation(async () => new Response(null, { status }));
    await assert.rejects(listAdminCoupons('token'), error => error instanceof AdminCouponApiError && error.status === status);
  }
});

test('Admin coupon list rejects malformed, duplicate and incomplete data', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json([coupon, coupon]));
  await assert.rejects(listAdminCoupons('token'), AdminCouponApiError);
  for (const invalid of [null, {}, [{ ...coupon, discountType: 'percent', discountValue: 101 }], [{ ...coupon, expiresAt: 'invalid' }], [{ ...coupon, isActive: 'true' }]]) {
    fetch.mock.mockImplementation(async () => Response.json(invalid));
    await assert.rejects(listAdminCoupons('token'), AdminCouponApiError);
  }
});

test('Admin coupon form converts local dates to UTC and retains optional limits and fixed discount', () => {
  const form = newCouponForm(coupon);
  assert.deepEqual(validateCouponForm(form), {});
  const payload = couponFormPayload({ ...form, code: ' tech50k ', usageLimit: '' });
  assert.equal(payload.code, 'TECH50K');
  assert.equal(payload.discountValue, 50000);
  assert.equal(payload.maxDiscountAmount, null);
  assert.equal(payload.usageLimit, null);
  assert.equal(payload.startsAt, '2026-11-01T00:00:00.000Z');
  assert.equal(couponDate('2026-11-01T00:00:00').toISOString(), payload.startsAt);
  const precise = { ...coupon, startsAt: '2026-11-01T00:00:00.123Z' };
  assert.equal(couponFormPayload(newCouponForm(precise), precise).startsAt, precise.startsAt);
});

test('Admin coupon form rejects percentage, numeric, code and date boundary errors', () => {
  const form = newCouponForm(coupon);
  assert.ok(validateCouponForm({ ...form, discountType: 'percent', discountValue: '101' }).discountValue);
  assert.ok(validateCouponForm({ ...form, discountValue: '1.5' }).discountValue);
  assert.ok(validateCouponForm({ ...form, discountValue: '2147483648' }).discountValue);
  assert.ok(validateCouponForm({ ...form, code: ' ' }).code);
  assert.ok(validateCouponForm({ ...form, minOrderAmount: '-1' }).minOrderAmount);
  assert.ok(validateCouponForm({ ...form, maxDiscountAmount: '-1' }).maxDiscountAmount);
  assert.ok(validateCouponForm({ ...form, usageLimit: '0' }).usageLimit);
  assert.ok(validateCouponForm({ ...form, expiresAt: form.startsAt }).expiresAt);
  assert.ok(validateCouponForm({ ...form, startsAt: '' }).startsAt);
});

test('Coupon statuses reflect activation and UTC validity windows without inventing usage counts', () => {
  const now = Date.parse('2026-11-25T00:00:00Z');
  assert.equal(couponStatus(coupon, now), 'active');
  assert.equal(couponStatus({ ...coupon, startsAt: '2026-11-26T00:00:00' }, now), 'upcoming');
  assert.equal(couponStatus({ ...coupon, expiresAt: '2026-11-24T00:00:00' }, now), 'expired');
  assert.equal(couponStatus({ ...coupon, isActive: false }, now), 'inactive');
});
