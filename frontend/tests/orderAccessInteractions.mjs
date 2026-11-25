import assert from 'node:assert/strict';

export async function runOrderAccessInteractions({ call, evaluate, navigatePage, waitFor, click, assertNoOverflow, cartItems, product }) {
  const setSession = async (role) => evaluate(`sessionStorage.setItem('techstore.auth', JSON.stringify({
    token: ${JSON.stringify(role === 'customer' ? 'customer-test-token' : 'admin-test-token')},
    user: { fullName: 'Người dùng kiểm thử', role: ${JSON.stringify(role)} }
  }))`);
  await navigatePage('/', "document.querySelector('.featured-category-grid')");
  cartItems.set(product.id, { productId: product.id, productTitle: product.name, imageUrl: product.imageUrl,
    unitPrice: product.price, stock: 8, quantity: 1 });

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
  await navigatePage('/gio-hang', "document.querySelector('a.cart-checkout')");
  await click('a.cart-checkout');
  await waitFor("document.querySelector('form.checkout-layout')");
  assert.equal(await evaluate("document.querySelector('.checkout-access')"), null);
  await navigatePage('/san-pham/101', "document.querySelector('.detail-buy-button')");
  assert.equal(await evaluate("document.querySelector('.detail-buy-button').disabled"), false);
  await click('.detail-buy-button');
  await waitFor("location.pathname === '/dat-hang' && document.querySelector('form.checkout-layout')");

  await evaluate("sessionStorage.removeItem('techstore.auth')");
  await navigatePage('/dat-hang', "document.querySelector('a[href=\"/dang-nhap\"]')");
  assert.equal(await evaluate("document.querySelector('form.checkout-layout, .checkout-access')"), null);
  console.log('PASS order access: admin checkout/product/cart blocked at desktop and mobile widths; customers can buy and guests retain login flow');
}
