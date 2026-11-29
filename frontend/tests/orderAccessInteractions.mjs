import assert from 'node:assert/strict';

export async function runOrderAccessInteractions({ call, evaluate, navigatePage, waitFor, click, setInput, assertNoOverflow, cartItems, product }) {
  const setSession = async (role) => evaluate(`sessionStorage.setItem('techstore.auth', JSON.stringify({
    token: ${JSON.stringify(role === 'customer' ? 'customer-test-token' : 'admin-test-token')},
    user: { fullName: 'Người dùng kiểm thử', role: ${JSON.stringify(role)} }
  }))`);
  await navigatePage('/', "document.querySelector('.featured-category-grid')");
  cartItems.set(product.id, { productId: product.id, productTitle: product.name, imageUrl: product.imageUrl,
    unitPrice: product.price, stock: 8, quantity: 1 });

  await setSession('admin');
  await navigatePage('/admin', "document.querySelector('.admin-orders-table tbody .admin-status-pending')");
  await click('.admin-orders-table tbody .admin-text-button');
  const primaryAction = '.admin-order-dialog[open] .admin-dialog-actions .primary-button';
  await waitFor(`document.querySelector('${primaryAction}')`);
  assert.equal(await evaluate(`document.querySelector('${primaryAction}').textContent`), 'Xác nhận đơn hàng');
  await click(primaryAction);
  await waitFor("document.querySelector('.admin-order-dialog .admin-status-confirmed')");
  assert.equal(await evaluate(`document.querySelector('${primaryAction}').textContent`), 'Chuyển sang Đang giao');
  await click(primaryAction);
  await waitFor("document.querySelector('.admin-order-dialog .admin-status-shipping')");
  console.log('PASS admin order status: confirmation precedes shipping');

  for (const [width, role] of [[1366, 'admin'], [360, 'Admin']]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    await setSession(role);
    await navigatePage('/dat-hang', "document.querySelector('.checkout-access')");
    assert.equal(await evaluate("document.querySelector('.checkout-access [role=alert]').textContent"), 'Tài khoản quản trị không được phép đặt hàng.');
    assert.equal(await evaluate("document.querySelector('form.checkout-layout')"), null);
    assert.equal(await evaluate("document.querySelector('.checkout-access a').getAttribute('href')"), '/admin');
    assert.equal(await evaluate("Boolean(sessionStorage.getItem('techstore.auth'))"), true, 'Permission denial must keep the admin logged in');
    await assertNoOverflow();

    await navigatePage('/san-pham/101', "document.querySelector('.product-detail-page .purchase-access-note')");
    assert.equal(await evaluate("document.querySelector('.detail-buy-button, .detail-add-button')"), null);
    await assertNoOverflow();
    await navigatePage('/gio-hang', "document.querySelector('.cart-summary .purchase-access-note')");
    assert.equal(await evaluate("document.querySelector('a.cart-checkout')"), null);
    await assertNoOverflow();
  }

  await setSession('customer');
  await navigatePage('/gio-hang', "document.querySelector('.header-account summary')");
  await click('.header-account summary');
  const ordersLink = '.header-account[open] a[href="/don-hang-cua-toi"]';
  assert.equal(await evaluate(`document.querySelector(${JSON.stringify(ordersLink)})?.previousElementSibling?.getAttribute('href')`), '/ho-so');
  await click(ordersLink);
  await waitFor("location.pathname === '/don-hang-cua-toi' && document.querySelector('.my-orders-list a')");
  assert.equal(await evaluate("document.querySelector('.header-account').open"), false);
  await click('.my-orders-list a');
  await waitFor("location.pathname === '/don-hang-cua-toi/15' && document.querySelector('.my-order-card h1')");
  console.log('PASS account menu: order history below profile opens the selected order');

  assert.equal(await evaluate("document.querySelector('.my-order-items a')"), null);
  await navigatePage('/don-hang-cua-toi', "document.querySelector('.my-order-items a')");
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.my-order-items a')].map(link => link.getAttribute('href'))"),
    ['/san-pham/101?review=1', '/san-pham/102?review=1']);
  await assertNoOverflow();
  await click('.my-order-items a[href="/san-pham/102?review=1"]');
  await waitFor("location.pathname === '/san-pham/102' && document.querySelector('#pd-review-dialog[open] #pd-review-form')");
  await click('#pd-review-dialog .pd-review-modal-close');
  await waitFor("!document.querySelector('#pd-review-dialog')");
  await navigatePage('/don-hang-cua-toi/16', "document.querySelector('.my-order-items a')");
  await click('.my-order-items a[href="/san-pham/101?review=1"]');
  await waitFor("location.pathname === '/san-pham/101' && document.querySelector('#pd-review-dialog[open] #pd-review-form')");
  console.log('PASS completed orders: each review link opens the selected product and its review form');

  await navigatePage('/gio-hang', "document.querySelector('a.cart-checkout')");
  await click('a.cart-checkout');
  await waitFor("document.querySelector('form.checkout-layout')");
  assert.equal(await evaluate("document.querySelector('.checkout-access')"), null);
  await waitFor("document.querySelector('input[value=VNPAY]:enabled')");
  await click('input[value=VNPAY]');
  assert.match(await evaluate("document.querySelector('.co-selected-payment').textContent"), /VNPAY/);
  assert.match(await evaluate("document.querySelector('.checkout-layout [type=submit]').textContent"), /thanh toán VNPAY/);
  const displayedTotal = () => evaluate("document.querySelector('.checkout-summary .cart-total strong').textContent");
  const originalTotal = await displayedTotal();
  await click('.cart-coupon-trigger');
  await setInput('#cart-coupon-code', 'invalid');
  await click('.coupon-entry button');
  await waitFor("document.querySelector('#cart-coupon-error')?.textContent.includes('không hợp lệ')");
  assert.equal(await displayedTotal(), originalTotal);
  await setInput('#cart-coupon-code', 'tech10');
  await click('.coupon-entry button');
  await waitFor("document.querySelector('.coupon-ticket strong')?.innerText === 'TECH10'");
  await click('.coupon-confirm');
  await waitFor("document.querySelector('.checkout-summary .coupon-discount-row')?.textContent.includes('TECH10')");
  assert.match(await displayedTotal(), /16\.990\.000/);
  await assertNoOverflow();
  await click('.coupon-applied button');
  assert.equal(await displayedTotal(), originalTotal);
  await waitFor("document.querySelector('input[value=MOMO]:enabled')");
  await click('input[value=MOMO]');
  assert.match(await evaluate("document.querySelector('.checkout-layout [type=submit]').textContent"), /thanh toán MoMo/);
  await navigatePage('/don-hang-cua-toi/15?payment=momo', "document.querySelector('.my-order-card')?.textContent.includes('Chờ xác nhận thanh toán')");
  await waitFor("document.querySelector('.order-payment-refresh')?.disabled === false");
  assert.equal(await evaluate("document.querySelector('.my-order-actions button').textContent"), 'Kiểm tra trạng thái thanh toán');
  await click('.my-order-actions button');
  await waitFor("document.querySelector('.my-order-actions')?.textContent.includes('Tiếp tục thanh toán MoMo')");
  await navigatePage('/san-pham/101', "document.querySelector('.detail-buy-button')");
  assert.equal(await evaluate("document.querySelector('.detail-buy-button').disabled"), false);
  await click('.detail-buy-button');
  await waitFor("location.pathname === '/dat-hang' && document.querySelector('form.checkout-layout')");

  await evaluate("sessionStorage.removeItem('techstore.auth')");
  await navigatePage('/dat-hang', "document.querySelector('a[href=\"/dang-nhap\"]')");
  assert.equal(await evaluate("document.querySelector('form.checkout-layout, .checkout-access')"), null);
  console.log('PASS order access: admin checkout/product/cart blocked at desktop and mobile widths; customers can buy and guests retain login flow');
}
