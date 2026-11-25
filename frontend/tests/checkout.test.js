import assert from 'node:assert/strict';
import test from 'node:test';
import { createPaymentUrl, placeOrder, refreshMomoPayment, validateShipping, CheckoutApiError } from '../src/services/checkoutApi.js';
import { checkCoupon, CouponApiError } from '../src/services/couponApi.js';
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

test('Checkout supports the legacy payment field and sends only supported fields', async t => {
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

test('Checkout defaults to COD and gives an explicit payment method precedence', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(receipt));
  await placeOrder('token', shipping, 150000);
  await placeOrder('token', { ...shipping, paymentMethod: 'MOMO' }, 150000, undefined, { paymentMethod: 'COD' });
  assert.deepEqual(fetch.mock.calls.map(call => JSON.parse(call.arguments[1].body).paymentMethod), ['COD', 'COD']);
});

test('Checkout applies a server-validated coupon to a VNPAY order and opens its payment URL', async t => {
  const coupon = { code: 'TECH10', discountAmount: 15000, totalAmount: 135000 };
  const gateway = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_TxnRef=test';
  const fetch = t.mock.method(globalThis, 'fetch', async url => {
    if (url === '/api/coupons/check') return Response.json(coupon);
    if (url === '/api/payments/create-url') return Response.json({ url: gateway });
    return Response.json({ ...receipt, paymentMethod: 'VNPAY', couponCode: coupon.code,
      discountAmount: coupon.discountAmount, totalAmount: coupon.totalAmount });
  });
  const checked = await checkCoupon(' tech10 ', 150000);
  const order = await placeOrder('customer-token', shipping, checked.totalAmount, undefined, { paymentMethod: 'VNPAY', coupon: checked });
  assert.equal(order.totalAmount, 135000);
  assert.equal(await createPaymentUrl('customer-token', order.id), gateway);
  assert.deepEqual(fetch.mock.calls.map(({ arguments: [url, options] }) => [url, JSON.parse(options.body)]), [
    ['/api/coupons/check', { code: 'TECH10', subtotal: 150000 }],
    ['/api/orders', { ...shipping, paymentMethod: 'VNPAY', expectedTotal: 135000, couponCode: 'TECH10', expectedDiscount: 15000 }],
    ['/api/payments/create-url', { orderId: 15 }],
  ]);
  assert.equal(fetch.mock.calls[2].arguments[1].headers.Authorization, 'Bearer customer-token');
});

test('Coupon and payment errors preserve the server message and reject invalid results', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ message: 'Mã giảm giá đã hết lượt sử dụng.' }, { status: 400 }));
  await assert.rejects(checkCoupon('TECH10', 150000), /hết lượt sử dụng/);
  fetch.mock.mockImplementation(async () => Response.json({ code: 'TECH10', discountAmount: 15000, totalAmount: 150000 }));
  await assert.rejects(checkCoupon('TECH10', 150000), CouponApiError);
  fetch.mock.mockImplementation(async () => Response.json({ url: 'javascript:void(0)' }));
  await assert.rejects(createPaymentUrl('token', 15), CheckoutApiError);
});

test('MoMo checkout submits the method and uses the authenticated MoMo payment endpoints', async t => {
  const url = 'https://test-payment.momo.vn/v2/gateway/pay?t=test';
  const fetch = t.mock.method(globalThis, 'fetch', async path => {
    if (path.endsWith('/create-url')) return Response.json({ url });
    if (path.endsWith('/status')) return Response.json({ refreshed: true });
    return Response.json({ ...receipt, paymentMethod: 'MOMO' });
  });
  const order = await placeOrder('customer-token', shipping, 150000, undefined, { paymentMethod: 'MOMO' });
  assert.equal(await createPaymentUrl('customer-token', order.id, undefined, order.paymentMethod), url);
  await refreshMomoPayment('customer-token', order.id);
  assert.deepEqual(fetch.mock.calls.map(call => call.arguments[0]), [
    '/api/orders', '/api/payments/momo/create-url', '/api/payments/momo/status',
  ]);
  assert.equal(JSON.parse(fetch.mock.calls[0].arguments[1].body).paymentMethod, 'MOMO');
  for (const { arguments: [, options] } of fetch.mock.calls.slice(1)) {
    assert.equal(options.headers.Authorization, 'Bearer customer-token');
    assert.deepEqual(JSON.parse(options.body), { orderId: order.id });
  }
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
