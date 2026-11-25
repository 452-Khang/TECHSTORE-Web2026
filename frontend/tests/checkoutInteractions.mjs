import assert from 'node:assert/strict';

export async function runCheckoutInteractions({ call, evaluate, navigatePage, waitFor, click, setInput, assertNoOverflow, cartItems, product, fixtures }) {
  const seedCart = () => cartItems.set(product.id, { productId: product.id, productTitle: product.name,
    imageUrl: product.imageUrl, unitPrice: product.price, stock: 8, quantity: 1 });
  const values = () => evaluate(`Object.fromEntries(['receiverName','receiverPhone','shippingAddress'].map(name => [name, document.querySelector('#checkout-'+name).value]))`);
  const open = () => navigatePage('/dat-hang', "document.querySelector('form.checkout-layout')");
  const visibleRadios = () => evaluate("[...document.querySelectorAll('input[name=paymentMethod]')].filter(input=>input.getBoundingClientRect().width>0).length");
  await navigatePage('/gio-hang', "document.querySelector('#cart-title') && document.querySelector('.cart-empty')");
  assert.equal(await evaluate("document.querySelector('.cart-empty a[href=\"/dang-nhap\"]') !== null"), true);
  console.log('PASS cart: visitors without a session see the sign-in prompt');
  await navigatePage('/', "document.querySelector('.featured-category-grid')");
  const savedSession = { fullName: 'Tên trong phiên cũ', phone: '0900000000', address: 'Địa chỉ trong phiên cũ', role: 'customer' };
  await evaluate(`sessionStorage.setItem('techstore.auth',JSON.stringify({token:'customer-test-token',user:${JSON.stringify(savedSession)}}))`);

  try {
    for (const width of [320, 390, 1366]) {
      seedCart();
      await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
      await open();
      await waitFor(`document.querySelector('#checkout-shippingAddress').value === ${JSON.stringify(fixtures.state.profile.address)}`);
      assert.deepEqual(await values(), { receiverName: fixtures.state.profile.fullName,
        receiverPhone: fixtures.state.profile.phone, shippingAddress: fixtures.state.profile.address });
      assert.equal(await evaluate("[...document.querySelectorAll('.checkout-fields input,.checkout-fields textarea')].every(input=>!input.readOnly&&!input.disabled)"), true);
      assert.equal(await evaluate("document.querySelector('.cart-coupon-trigger')?.disabled"), false);
      assert.equal(await evaluate("document.querySelector('.cart-coupon-trigger').getAttribute('aria-haspopup')"), 'dialog');
      if (width >= 1024) assert.equal(await evaluate("getComputedStyle(document.querySelector('.checkout-summary')).position"), 'absolute');
      if (width >= 1024) {
        assert.equal(await evaluate("getComputedStyle(document.querySelector('.co-form-column')).position"), 'static');
        assert.equal(await evaluate("document.querySelector('.co-form-column').getBoundingClientRect().top >= 0"), true);
      }
      assert.equal(await evaluate("getComputedStyle(document.querySelector('.checkout-items')).overflowY"), 'visible');
      assert.equal(await visibleRadios(), 1);
      assert.equal(await evaluate("document.querySelector('input[name=paymentMethod]:checked').value"), 'COD');
      await click('.co-add-payment-method');
      assert.equal(await evaluate("document.querySelector('.co-add-payment-method').getAttribute('aria-expanded')"), 'true');
      assert.equal(await visibleRadios(), 7);
      assert.equal(await evaluate("[...document.querySelectorAll('.co-online-list input:not(:disabled)')].map(input=>input.value).join(',')"), 'MOMO,VNPAY');
      assert.equal(await evaluate("[...document.querySelectorAll('.co-online-list input:disabled')].length"), 4);
      assert.equal(fixtures.state.orders.length, 0, 'Expanding payment methods must never submit the order');
      await assertNoOverflow();
      await click('.co-add-payment-method');
      assert.equal(await visibleRadios(), 1);
      assert.equal(await evaluate("document.querySelector('input[name=paymentMethod]:checked').value"), 'COD');
      for (const [name, value] of Object.entries({ receiverName: 'Người nhận khác', receiverPhone: '0987654321', shippingAddress: '456 Lê Lợi, Đà Nẵng' })) {
        await setInput('#checkout-' + name, value);
      }
      assert.equal((await values()).receiverName, 'Người nhận khác');
      await assertNoOverflow();
    }
    console.log('PASS checkout: latest account data, editable shipping, COD default and expandable payment methods at 320/390/1366px');

    fixtures.state.holdProfile = true;
    await open();
    await setInput('#checkout-receiverName', 'Tên đang nhập');
    await setInput('#checkout-shippingAddress', '');
    fixtures.releaseProfile();
    await waitFor(`document.querySelector('#checkout-receiverPhone').value === ${JSON.stringify(fixtures.state.profile.phone)}`);
    assert.equal((await values()).receiverName, 'Tên đang nhập');
    assert.equal((await values()).shippingAddress, '', 'A cleared address is an intentional edit');
    console.log('PASS checkout: a delayed profile response never overwrites edited or cleared fields');

    fixtures.state.failProfile = true;
    await open();
    await waitFor("document.querySelector('.co-profile-warning')");
    assert.deepEqual(await values(), { receiverName: savedSession.fullName, receiverPhone: savedSession.phone, shippingAddress: savedSession.address });
    await setInput('#checkout-receiverName', 'Tên sửa khi lỗi');
    fixtures.state.failProfile = false;
    await click('.co-profile-warning button');
    await waitFor(`document.querySelector('#checkout-shippingAddress').value === ${JSON.stringify(fixtures.state.profile.address)}`);
    assert.equal((await values()).receiverName, 'Tên sửa khi lỗi');
    assert.equal(await evaluate("document.querySelector('.co-profile-warning')"), null);
    console.log('PASS checkout: profile errors preserve session data; retry preserves user edits');

    fixtures.state.profile = { ...fixtures.state.profile, phone: null, address: null };
    await open();
    await waitFor("document.querySelector('#checkout-receiverPhone').value === ''");
    assert.equal((await values()).shippingAddress, '');
    const edited = { receiverName: '  Người nhận mới  ', receiverPhone: '0987654321', shippingAddress: '789 Trần Phú, Đà Nẵng' };
    for (const [name, value] of Object.entries(edited)) await setInput('#checkout-' + name, value);
    await click('.co-add-payment-method');
    await click('input[name="paymentMethod"][value="MOMO"]');
    assert.equal(await evaluate("document.querySelector('input[name=paymentMethod]:checked').value"), 'MOMO');
    await evaluate("document.querySelector('form.checkout-layout').requestSubmit()");
    await waitFor("document.querySelector('#order-success-title')");
    assert.deepEqual(fixtures.state.orders, [{ ...edited, receiverName: edited.receiverName.trim(), paymentMethod: 'MOMO', expectedTotal: product.price }]);
    assert.equal(fixtures.state.profile.address, null, 'Shipping overrides apply to this order, leaving the account profile unchanged');
    assert.equal(await evaluate("JSON.parse(sessionStorage.getItem('techstore.auth')).user.address"), savedSession.address);
    console.log('PASS checkout: missing profile fields remain editable; order uses changed shipping and selected payment method without changing the account');
    const savedAuth = await evaluate("sessionStorage.getItem('techstore.auth')");
    await evaluate(`sessionStorage.setItem('techstore.auth',JSON.stringify({token:'expired-test-token',user:${JSON.stringify(savedSession)}}))`);
    await navigatePage('/gio-hang', "sessionStorage.getItem('techstore.auth') === null && document.querySelector('#cart-title') && document.querySelector('.cart-empty')");
    assert.equal(await evaluate("document.querySelector('.cart-empty a[href=\"/dang-nhap\"]') !== null"), true);
    await evaluate(`sessionStorage.setItem('techstore.auth', ${JSON.stringify(savedAuth)})`);
    console.log('PASS cart: an expired session returns to the sign-in prompt without crashing');
  } finally {
    fixtures.releaseProfile();
  }
}
