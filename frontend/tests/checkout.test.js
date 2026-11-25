import assert from 'node:assert/strict';
import test from 'node:test';
import { placeOrder, validateShipping, CheckoutApiError } from '../src/services/checkoutApi.js';
import { getCart, CartApiError } from '../src/services/cartApi.js';

const shipping = { receiverName: 'Nguyễn Văn An', receiverPhone: '0901234567', shippingAddress: '123 Nguyễn Văn Cừ, TP.HCM' };
const receipt = { id: 15, ...shipping, paymentMethod: 'COD', totalAmount: 150000, items: [{ quantity: 1, unitPrice: 150000 }] };

test('Checkout validates name, Vietnamese mobile and full address before sending', async t => {
  assert.deepEqual(validateShipping(shipping), {});
  assert.deepEqual(validateShipping({ ...shipping, receiverPhone: '+84901234567' }), {});
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(receipt));
  await assert.rejects(placeOrder('token', { receiverName: '', receiverPhone: 'abc', shippingAddress: '123' }, 150000), error => Object.keys(error.fieldErrors).length === 3);
  assert.equal(fetch.mock.callCount(), 0);
});

test('Checkout posts the selected COD/MoMo/VNPAY method and receiver data without trusting coupon/item prices', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async (_url, options) => {
    const paymentMethod = JSON.parse(options.body).paymentMethod;
    return Response.json({ ...receipt, paymentMethod });
  });
  assert.equal((await placeOrder('customer-token', { ...shipping, paymentMethod: 'MOMO', coupon: 'TECH100', items: [{ price: 1 }] }, 150000)).id, 15);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, '/api/orders');
  assert.equal(options.method, 'POST');
  assert.equal(options.headers.Authorization, 'Bearer customer-token');
  assert.deepEqual(JSON.parse(options.body), { ...shipping, paymentMethod: 'MOMO', expectedTotal: 150000 });
});

test('Stock/price errors and server validation preserve actionable errors', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ message: 'Sản phẩm không đủ tồn kho.' }, { status: 400 }));
  await assert.rejects(placeOrder('token', shipping, 150000), /không đủ tồn kho/);
  fetch.mock.mockImplementation(async () => Response.json({ errors: { ReceiverPhone: ['Số điện thoại chưa hợp lệ.'] } }, { status: 400 }));
  await assert.rejects(placeOrder('token', shipping, 150000), error => Boolean(error.fieldErrors.receiverPhone));
});

test('Network/5xx/malformed success are uncertain and must never be automatically retried', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('offline'); });
  await assert.rejects(placeOrder('token', shipping, 150000), error => error instanceof CheckoutApiError && error.uncertain);
  fetch.mock.mockImplementation(async () => new Response('server error', { status: 500 }));
  await assert.rejects(placeOrder('token', shipping, 150000), error => error.uncertain);
  fetch.mock.mockImplementation(async () => Response.json({ ...receipt, totalAmount: 1 }));
  await assert.rejects(placeOrder('token', shipping, 150000), error => error.uncertain);
  assert.equal(fetch.mock.callCount(), 3);
});

test('Forbidden checkout reports the permission error without retrying or treating it as an uncertain order', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 403 }));
  await assert.rejects(placeOrder('admin-token', shipping, 150000), error =>
    error instanceof CheckoutApiError && error.status === 403 && !error.uncertain
    && error.message === 'Tài khoản quản trị không được phép đặt hàng.');
  fetch.mock.mockImplementation(async () => Response.json({ message: 'Chỉ tài khoản khách hàng được phép đặt hàng.' }, { status: 403 }));
  await assert.rejects(placeOrder('old-customer-token', shipping, 150000), /Chỉ tài khoản khách hàng/);
  assert.equal(fetch.mock.callCount(), 2);
});

test('Cart rejects malformed totals and normalizes old availability fields', async t => {
  const cart = { items: [{ productId: 1, productTitle: 'Laptop', unitPrice: 150000, quantity: 2, stock: 5 }], totalQuantity: 2, totalAmount: 300000 };
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ data: cart }));
  assert.equal((await getCart('token')).items[0].isAvailable, true);
  fetch.mock.mockImplementation(async () => Response.json({ data: { ...cart, totalAmount: 1 } }));
  await assert.rejects(getCart('token'), CartApiError);
});
