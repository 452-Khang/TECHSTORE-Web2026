export function createPaymentFixtures(cartItems) {
  let sequence = 100;
  const state = { orders: new Map(), orderRequests: [], paymentRequests: [], refreshRequests: [], refreshResult: 'pending',
    failRefresh: false, failLink: false, methodsAvailable: true, failMethods: false, expire: false };
  const profile = { fullName: 'Nguyễn Văn An', phone: '0901234567', address: '123 Nguyễn Văn Cừ, TP.HCM', role: 'customer' };
  function seedOrder(method, paymentStatus = 'pending') {
    const order = { id: ++sequence, status: 'pending', paymentMethod: method, paymentStatus, receiverName: profile.fullName,
      receiverPhone: profile.phone, shippingAddress: profile.address, totalAmount: 150000, subtotal: 150000, discountAmount: 0,
      items: [{ productId: 101, productTitle: 'Sản phẩm thanh toán thử', quantity: 1, unitPrice: 150000, subTotal: 150000 }] };
    state.orders.set(order.id, order); return order;
  }
  async function handle(request, response, url) {
    if (url.pathname === '/api/payments/methods') {
      response.setHeader('Content-Type', 'application/json');
      if (state.failMethods) response.writeHead(503).end(JSON.stringify({ message: 'Test methods failure' }));
      else response.end(JSON.stringify({ vnpay: state.methodsAvailable, minimumVnpayAmount: 5000, momo: state.methodsAvailable, minimumMomoAmount: 1000, maximumMomoAmount: 50000000 }));
      return true;
    }
    const relevant = url.pathname === '/api/auth/profile' || url.pathname === '/api/orders'
      || url.pathname.startsWith('/api/my-orders/') || url.pathname.startsWith('/api/payments/');
    if (!relevant) return false;
    response.setHeader('Content-Type', 'application/json');
    if (state.expire || request.headers.authorization !== 'Bearer customer-test-token') {
      response.writeHead(401).end(JSON.stringify({ message: 'Phiên đã hết hạn.' })); return true;
    }
    if (url.pathname === '/api/auth/profile') { response.end(JSON.stringify({ success: true, user: profile })); return true; }
    let raw = ''; for await (const chunk of request) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    if (url.pathname === '/api/orders') {
      state.orderRequests.push(body);
      const items = [...cartItems.values()].map(item => ({ ...item, subTotal: item.unitPrice * item.quantity }));
      const totalAmount = items.reduce((sum, item) => sum + item.subTotal, 0);
      const order = { ...seedOrder(body.paymentMethod, 'unpaid'), ...body, items, totalAmount, subtotal: totalAmount };
      state.orders.set(order.id, order); cartItems.clear(); response.end(JSON.stringify(order)); return true;
    }
    const order = state.orders.get(Number(url.pathname.startsWith('/api/my-orders/') ? url.pathname.split('/')[3] : body.orderId));
    if (!order) { response.writeHead(404).end(JSON.stringify({ message: 'Không tìm thấy đơn hàng của bạn.' })); return true; }
    if (request.method === 'GET') { response.end(JSON.stringify({ success: true, data: order })); return true; }
    if (url.pathname.endsWith('/status')) {
      state.refreshRequests.push({ orderId: order.id, provider: order.paymentMethod });
      if (state.failRefresh) response.writeHead(502).end(JSON.stringify({ message: 'Chưa thể xác minh giao dịch. Vui lòng kiểm tra lại sau.' }));
      else { order.paymentStatus = state.refreshResult; response.end(JSON.stringify({ refreshed: true })); }
      return true;
    }
    state.paymentRequests.push({ orderId: order.id, provider: order.paymentMethod });
    order.paymentStatus = 'pending';
    if (state.failLink) { response.writeHead(502).end(JSON.stringify({ message: 'Chưa thể mở trang thanh toán.' })); return true; }
    const gateway = order.paymentMethod === 'MOMO' ? 'https://test-payment.momo.vn/v2/gateway/pay' : 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
    response.end(JSON.stringify({ url: `${gateway}?testOrderId=${order.id}&provider=${order.paymentMethod}` })); return true;
  }
  return { state, handle, seedOrder };
}
