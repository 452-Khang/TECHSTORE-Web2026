import assert from 'node:assert/strict';

export async function runCouponInteractions({ call, evaluate, navigatePage, waitFor, click, setInput, pressKey, assertNoOverflow, screenshot, cartItems, product, fixtures }) {
  cartItems.set(product.id, { productId: product.id, productTitle: product.name,
    imageUrl: product.imageUrl, unitPrice: product.price, stock: 8, quantity: 1 });
  const openCart = () => navigatePage('/gio-hang', "document.querySelector('.cart-coupon-trigger')");
  const openDialog = async () => { await click('.cart-coupon-trigger'); await waitFor("document.querySelector('.coupon-dialog[open]')"); };
  const moneyValue = selector => evaluate(`Number(document.querySelector(${JSON.stringify(selector)}).innerText.replace(/[^0-9]/g, ''))`);
  for (const width of [320, 390, 1366]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
    await openCart();
    await openDialog();
    await waitFor("document.querySelector('.coupon-empty img').naturalWidth > 0");
    assert.equal(await evaluate("document.activeElement.id"), 'cart-coupon-code');
    assert.equal(await evaluate("document.querySelector('.coupon-entry button').disabled"), true);
    assert.equal(await evaluate("document.body.style.overflow"), 'hidden');
    assert.equal(await evaluate("document.querySelector('.coupon-dialog').scrollWidth <= document.querySelector('.coupon-dialog').clientWidth"), true);
    await assertNoOverflow();
    await screenshot('coupon-empty-' + width);
    await pressKey('Escape');
    await waitFor("!document.querySelector('.coupon-dialog')");
    assert.equal(await evaluate("document.activeElement.classList.contains('cart-coupon-trigger')"), true);
    assert.notEqual(await evaluate("document.body.style.overflow"), 'hidden');
  }
  console.log('PASS coupon: reference dialog, image, focus, Escape and no overflow at 320/390/1366px');

  await openDialog();
  await setInput('#cart-coupon-code', 'BAD');
  await click('.coupon-entry button');
  await waitFor("document.querySelector('#cart-coupon-error')");
  assert.equal(await evaluate("document.querySelector('#cart-coupon-error').innerText.includes('không hợp lệ')"), true);
  await setInput('#cart-coupon-code', ' save10 ');
  const previousChecks = fixtures.state.couponRequests.length;
  await evaluate("document.querySelector('.coupon-entry').requestSubmit(); document.querySelector('.coupon-entry').requestSubmit()");
  await waitFor("document.querySelector('.coupon-ticket strong')?.innerText === 'SAVE10'");
  assert.equal(fixtures.state.couponRequests.length, previousChecks + 1, 'Double click must only check once');
  assert.equal(await evaluate("sessionStorage.getItem('techstore.coupon')"), null, 'A preview is saved after confirmation');
  await screenshot('coupon-valid-desktop');
  await click('.coupon-confirm');
  await waitFor("document.querySelector('.coupon-applied')");
  assert.equal(await moneyValue('.cart-total strong'), product.price * .9);
  assert.equal(await evaluate("sessionStorage.getItem('techstore.coupon')"), 'SAVE10');

  await click('.cart-quantity button:last-child');
  await waitFor(`document.querySelector('.cart-quantity input').value === '2' && document.querySelector('.coupon-applied')`);
  assert.equal(await moneyValue('.cart-total strong'), product.price * 2 * .9);
  assert.deepEqual(fixtures.state.couponRequests.at(-1), { code: 'SAVE10', subtotal: product.price * 2 });
  await openCart();
  await waitFor("document.querySelector('.coupon-applied')");
  assert.equal(await moneyValue('.cart-total strong'), product.price * 2 * .9);
  console.log('PASS coupon: invalid code, normalized valid code, confirmation, quantity recheck and page reload');

  fixtures.state.failCoupon = true;
  await openCart();
  await waitFor("document.querySelector('.coupon-recovery')");
  assert.equal(await evaluate("document.querySelector('.cart-summary .cart-checkout').disabled"), true);
  fixtures.state.failCoupon = false;
  await click('.coupon-recovery button');
  await waitFor("document.querySelector('.coupon-applied')");
  fixtures.state.expiredCoupon = true;
  await openCart();
  await waitFor("document.querySelector('.coupon-error')");
  assert.equal(await evaluate("sessionStorage.getItem('techstore.coupon')"), null);
  assert.equal(await moneyValue('.cart-total strong'), product.price * 2);
  fixtures.state.expiredCoupon = false;
  await openDialog();
  await setInput('#cart-coupon-code', 'SAVE10');
  await click('.coupon-entry button');
  await waitFor("document.querySelector('.coupon-ticket')");
  await click('.coupon-confirm');
  await click('.coupon-applied button');
  await waitFor("!document.querySelector('.coupon-applied')");
  assert.equal(await moneyValue('.cart-total strong'), product.price * 2);
  await openDialog();
  await setInput('#cart-coupon-code', 'SAVE10');
  await click('.coupon-entry button');
  await waitFor("document.querySelector('.coupon-ticket')");
  await click('.coupon-confirm');
  console.log('PASS coupon: server failure recovery, expired code removal and manual removal');

  await navigatePage('/dat-hang', "document.querySelector('form.checkout-layout')");
  await waitFor("document.querySelector('.coupon-applied')");
  assert.equal(await moneyValue('.cart-total strong'), product.price * 2 * .9);
  const shipping = { receiverName: 'Khách dùng mã giảm giá', receiverPhone: '0901234567', shippingAddress: '123 Nguyễn Văn Cừ, TP.HCM' };
  for (const [name, value] of Object.entries(shipping)) await setInput('#checkout-' + name, value);
  const orderCount = fixtures.state.orders.length;
  await openDialog();
  await setInput('#cart-coupon-code', 'SAVE10');
  await click('.coupon-entry button');
  await waitFor("document.querySelector('.coupon-entry').getAttribute('aria-busy') === 'false'");
  assert.equal(fixtures.state.orders.length, orderCount, 'Checking a coupon in the portal must not submit the checkout form');
  await click('.coupon-confirm');
  assert.equal(fixtures.state.orders.length, orderCount, 'Confirming a coupon must not submit the checkout form');
  await evaluate("document.querySelector('form.checkout-layout').requestSubmit()");
  await waitFor("document.querySelector('#order-success-title')");
  assert.deepEqual(fixtures.state.orders.at(-1), { ...shipping, paymentMethod: 'COD', couponCode: 'SAVE10',
    expectedTotal: product.price * 2 * .9, expectedDiscount: product.price * 2 / 10 });
  assert.equal(await evaluate("sessionStorage.getItem('techstore.coupon')"), null);
  assert.equal(cartItems.size, 0);
  console.log('PASS coupon: cart selection reaches checkout, discounted order receipt and code cleared on success');
}
