import assert from 'node:assert/strict';

export async function runPaymentInteractions({ call, evaluate, navigatePage, waitFor, click, assertNoOverflow, screenshot, fixtures, cartItems, product, origin, setGatewayHandler }) {
  const seedCart = () => cartItems.set(product.id, { productId: product.id, productTitle: product.name, imageUrl: product.imageUrl, unitPrice: 150000, stock: 8, quantity: 1 });
  setGatewayHandler(async params => {
    const url = new URL(params.request.url);
    const id = Number(url.searchParams.get('testOrderId'));
    const provider = url.searchParams.get('provider');
    if (!provider || !Number.isSafeInteger(id) || id < 1) {
      await call('Fetch.fulfillRequest', { requestId: params.requestId, responseCode: 204 }); return;
    }
    assert.ok(['sandbox.vnpayment.vn', 'test-payment.momo.vn'].includes(url.hostname));
    const html = `<html><body><h1 id="mock-sandbox">Sandbox gateway test</h1><p>Gateway response is mocked; no merchant or funds are used.</p><a id="mock-return" href="${origin}/don-hang-cua-toi/${id}?payment=${provider.toLowerCase()}">Return to store</a></body></html>`;
    await call('Fetch.fulfillRequest', { requestId: params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/html' }], body: Buffer.from(html).toString('base64') });
  });
  await call('Fetch.enable', { patterns: [{ urlPattern: 'https://sandbox.vnpayment.vn/*' }, { urlPattern: 'https://test-payment.momo.vn/*' }] });
  try {
    await navigatePage('/don-hang-cua-toi/101?payment=vnpay', "document.querySelector('.my-orders-page a[href=\"/dang-nhap\"]')");
    await evaluate("sessionStorage.setItem('techstore.auth',JSON.stringify({token:'customer-test-token',user:{fullName:'Nguyễn Văn An',role:'customer'}}))");
    for (const method of ['VNPAY', 'MOMO']) {
      seedCart();
      await navigatePage('/dat-hang', "document.querySelector('form.checkout-layout')");
      await waitFor("document.querySelector('#checkout-shippingAddress').value.length > 10");
      await waitFor(`document.querySelector('input[value="${method}"]').disabled === false`);
      await click(`input[value="${method}"]`);
      const before = fixtures.state.orderRequests.length;
      await evaluate("document.querySelector('form.checkout-layout').requestSubmit();document.querySelector('form.checkout-layout').requestSubmit()");
      await waitFor("document.querySelector('#mock-sandbox')");
      assert.equal(fixtures.state.orderRequests.length, before + 1);
      assert.equal(fixtures.state.orderRequests.at(-1).paymentMethod, method);
      assert.equal(fixtures.state.orderRequests.at(-1).expectedTotal, 150000);
      fixtures.state.refreshResult = 'paid';
      await click('#mock-return');
      await waitFor("document.querySelector('[data-payment-state=paid]')");
      assert.equal(await evaluate("document.querySelector('.order-payment-actions button')"), null);
      assert.equal(await evaluate("document.querySelector('.order-payment-message').textContent.includes('150.000')"), true);
    }
    console.log('PASS payments: authenticated checkout, one order per submit, sandbox navigation and server-confirmed VNPay/MoMo return');

    for (const method of ['VNPAY', 'MOMO']) {
      const order = fixtures.seedOrder(method);
      fixtures.state.refreshResult = 'pending';
      await navigatePage(`/don-hang-cua-toi/${order.id}?payment=${method.toLowerCase()}&resultCode=0&vnp_ResponseCode=00`, "document.querySelector('[data-payment-state=pending]')");
      await waitFor("document.querySelector('.order-payment-refresh')?.disabled === false");
      assert.equal(await evaluate("document.querySelector('[data-payment-state=paid]')"), null);
      assert.equal(await evaluate("document.querySelector('.order-payment-actions .is-primary')"), null);
      const paymentsBefore = fixtures.state.paymentRequests.length;
      const ordersBefore = fixtures.state.orderRequests.length;
      order.paymentStatus = 'paid';
      await waitFor("document.querySelector('[data-payment-state=paid]')");
      assert.equal(fixtures.state.paymentRequests.length, paymentsBefore);
      assert.equal(fixtures.state.orderRequests.length, ordersBefore);
    }
    console.log('PASS payments: forged redirect parameters never mark paid; delayed notification is reflected by read-only polling');

    for (const method of ['VNPAY', 'MOMO']) {
      const order = fixtures.seedOrder(method);
      fixtures.state.refreshResult = 'failed';
      await navigatePage(`/don-hang-cua-toi/${order.id}?payment=${method.toLowerCase()}`, "document.querySelector('[data-payment-state=failed]')");
      const ordersBefore = fixtures.state.orderRequests.length;
      const attemptsBefore = fixtures.state.paymentRequests.length;
      await evaluate("document.querySelector('.order-payment-actions .is-primary').click();document.querySelector('.order-payment-actions .is-primary').click()");
      await waitFor("document.querySelector('#mock-sandbox')");
      assert.equal(fixtures.state.paymentRequests.length, attemptsBefore + 1);
      assert.equal(fixtures.state.orderRequests.length, ordersBefore);
      fixtures.state.refreshResult = 'paid';
      await click('#mock-return');
      await waitFor("document.querySelector('[data-payment-state=paid]')");
    }
    console.log('PASS payments: confirmed failures retry the existing order once, then resolve to paid');

    const pendingOrder = fixtures.seedOrder('VNPAY');
    fixtures.state.failRefresh = true;
    await navigatePage(`/don-hang-cua-toi/${pendingOrder.id}?payment=vnpay`, "document.querySelector('.my-order-error[role=alert]')");
    assert.equal(await evaluate("document.querySelector('[data-payment-state=pending]') !== null"), true);
    fixtures.state.failRefresh = false; fixtures.state.refreshResult = 'paid';
    await click('.order-payment-refresh');
    await waitFor("document.querySelector('[data-payment-state=paid]')");
    for (const width of [1366, 390, 320]) {
      await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
      await assertNoOverflow();
      if (width !== 320) await screenshot('online-payment-paid-' + width);
    }
    fixtures.state.methodsAvailable = false;
    seedCart();
    await navigatePage('/dat-hang', "document.querySelector('form.checkout-layout')");
    await waitFor("document.querySelector('input[value=VNPAY]').disabled && document.querySelector('input[value=MOMO]').disabled");
    assert.equal(await evaluate("document.querySelector('input[value=COD]').disabled"), false);
    fixtures.state.failMethods = true;
    await navigatePage('/dat-hang', "document.querySelector('form.checkout-layout [role=alert]')");
    fixtures.state.failMethods = false; fixtures.state.methodsAvailable = true;
    await evaluate("[...document.querySelectorAll('button')].find(button=>button.textContent==='Tải lại phương thức thanh toán').click()");
    await waitFor("!document.querySelector('input[value=VNPAY]').disabled && !document.querySelector('input[value=MOMO]').disabled");
    fixtures.state.expire = true;
    await navigatePage(`/don-hang-cua-toi/${pendingOrder.id}`, "document.querySelector('.my-orders-page a[href=\"/dang-nhap\"]')");
    assert.equal(await evaluate("sessionStorage.getItem('techstore.auth')"), null);
    console.log('PASS payments: query failures/retry, missing configuration, method reload, expired session and responsive 320/390/1366px');
  } finally { await call('Fetch.disable'); setGatewayHandler(null); }
}
