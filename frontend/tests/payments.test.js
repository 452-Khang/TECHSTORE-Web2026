import assert from 'node:assert/strict';
import test from 'node:test';
import { createPaymentUrl, getPaymentMethods, refreshPaymentStatus, CheckoutApiError } from '../src/services/checkoutApi.js';
import { getMyOrder, MyOrdersApiError } from '../src/services/myOrdersApi.js';

test('Payment URLs are limited to the correct sandbox gateway', async t => {
  const fetch = t.mock.method(globalThis, 'fetch');
  for (const url of ['https://evil.test/pay', 'https://sandbox.vnpayment.vn.evil.test/pay', 'https://pay.vnpay.vn/pay', 'javascript:alert(1)', 'https://user:password@sandbox.vnpayment.vn/paymentv2/vpcpay.html']) {
    fetch.mock.mockImplementation(async () => Response.json({ url }));
    await assert.rejects(createPaymentUrl('token', 15), CheckoutApiError);
  }
  fetch.mock.mockImplementation(async () => Response.json({ url: 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?ref=test' }));
  assert.match(await createPaymentUrl('token', 15), /^https:\/\/sandbox\.vnpayment\.vn\//);
  await assert.rejects(createPaymentUrl('token', 15, undefined, 'MOMO'), CheckoutApiError);
});

test('Payment reconciliation calls the provider endpoint without creating a second order or payment URL', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ refreshed: true }));
  await refreshPaymentStatus('token', 15, 'VNPAY');
  await refreshPaymentStatus('token', 16, 'MOMO');
  assert.deepEqual(fetch.mock.calls.map(call => call.arguments[0]), ['/api/payments/vnpay/status', '/api/payments/momo/status']);
  for (const call of fetch.mock.calls) assert.equal(call.arguments[1].headers.Authorization, 'Bearer token');
  assert.throws(() => refreshPaymentStatus('token', -1, 'VNPAY'), CheckoutApiError);
});

test('Payment method availability validates limits and reports configuration/network failures', async t => {
  const methods = { vnpay: false, minimumVnpayAmount: 5000, momo: false, minimumMomoAmount: 1000, maximumMomoAmount: 50000000 };
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(methods));
  assert.deepEqual(await getPaymentMethods(), methods);
  assert.equal(fetch.mock.calls[0].arguments[1].cache, 'no-store');
  fetch.mock.mockImplementation(async () => Response.json({ ...methods, maximumMomoAmount: 0 }));
  await assert.rejects(getPaymentMethods(), /chưa hợp lệ/);
  fetch.mock.mockImplementation(async () => { throw new TypeError('offline'); });
  await assert.rejects(getPaymentMethods(), /COD/);
});

test('Order status is read from the authenticated backend and never from gateway query parameters', async t => {
  const data = { id: 15, items: [], totalAmount: 150000, paymentMethod: 'VNPAY', paymentStatus: 'pending' };
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ success: true, data }));
  assert.equal((await getMyOrder('token', '15')).paymentStatus, 'pending');
  assert.equal(fetch.mock.calls[0].arguments[1].cache, 'no-store');
  fetch.mock.mockImplementation(async () => Response.json({ success: true, data: { ...data, paymentStatus: 'anything' } }));
  await assert.rejects(getMyOrder('token', '15'), MyOrdersApiError);
  fetch.mock.mockImplementation(async () => Response.json({ success: true, data: { ...data, id: 16 } }));
  await assert.rejects(getMyOrder('token', '15'), MyOrdersApiError);
});
