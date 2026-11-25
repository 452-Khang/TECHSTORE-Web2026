import assert from 'node:assert/strict';
import test from 'node:test';
import { checkCoupon, CouponApiError } from '../src/services/couponApi.js';
import { placeOrder } from '../src/services/checkoutApi.js';

test('Coupon check sends the normalized code and current subtotal to the backend', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ code: 'SAVE10', discountAmount: 10000, totalAmount: 90000 }));
  assert.deepEqual(await checkCoupon(' save10 ', 100000), { code: 'SAVE10', discountAmount: 10000, totalAmount: 90000 });
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, '/api/coupons/check');
  assert.equal(options.method, 'POST');
  assert.deepEqual(JSON.parse(options.body), { code: 'SAVE10', subtotal: 100000 });
});

test('Coupon errors preserve backend eligibility messages and allow connection retry', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ message: 'Mã giảm giá đã hết lượt sử dụng.' }, { status: 400 }));
  await assert.rejects(checkCoupon('LIMIT', 100000), error => error instanceof CouponApiError && error.status === 400 && /hết lượt/.test(error.message));
  fetch.mock.mockImplementation(async () => { throw new TypeError('offline'); });
  await assert.rejects(checkCoupon('SAVE10', 100000), error => error.status === 0 && /kết nối/.test(error.message));
});

test('Coupon validation rejects malformed discounts, totals and blank codes', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ code: 'SAVE10', discountAmount: 150000, totalAmount: -50000 }));
  await assert.rejects(checkCoupon('SAVE10', 100000), CouponApiError);
  fetch.mock.mockImplementation(async () => Response.json({ code: 'SAVE10', discountAmount: 10000, totalAmount: 1 }));
  await assert.rejects(checkCoupon('SAVE10', 100000), CouponApiError);
  await assert.rejects(checkCoupon('  ', 100000), CouponApiError);
  assert.equal(fetch.mock.callCount(), 2);
});

test('Checkout sends couponCode and accepts a server receipt with discount and zero payable total', async t => {
  const shipping = { receiverName: 'Nguyễn Văn An', receiverPhone: '0901234567', shippingAddress: '123 Nguyễn Văn Cừ, TP.HCM' };
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 41, ...shipping, paymentMethod: 'COD',
    couponCode: 'FREE', subtotal: 100000, discountAmount: 100000, totalAmount: 0, items: [{ quantity: 1, unitPrice: 100000 }] }));
  const order = await placeOrder('token', { ...shipping, couponCode: ' free ' }, 0);
  assert.equal(order.totalAmount, 0);
  assert.deepEqual(JSON.parse(fetch.mock.calls[0].arguments[1].body), { ...shipping, paymentMethod: 'COD', expectedTotal: 0, couponCode: 'FREE' });
  fetch.mock.mockImplementation(async () => Response.json({ ...order, discountAmount: 99999 }));
  await assert.rejects(placeOrder('token', { ...shipping, couponCode: 'FREE' }, 0), error => error.uncertain);
});
