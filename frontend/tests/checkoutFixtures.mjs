export function createCheckoutFixtures(cartItems) {
  const heldProfiles = [];
  const state = {
    profile: { fullName: 'Nguyễn Văn An', phone: '0901234567', address: '123 Nguyễn Văn Cừ, TP.HCM', role: 'customer' },
    holdProfile: false, failProfile: false, profileRequests: 0, orders: [], paymentRequests: [],
    couponRequests: [], failCoupon: false, expiredCoupon: false,
  };
  return {
    state,
    releaseProfile() {
      state.holdProfile = false;
      heldProfiles.splice(0).forEach(resolve => resolve());
    },
    async handle(request, response, url) {
      const profileRequest = url.pathname === '/api/auth/profile' && request.method === 'GET';
      const orderRequest = url.pathname === '/api/orders' && request.method === 'POST';
      const momoLinkRequest = url.pathname === '/api/payments/momo/create-url' && request.method === 'POST';
      const couponRequest = url.pathname === '/api/coupons/check' && request.method === 'POST';
      if (!profileRequest && !orderRequest && !couponRequest && !momoLinkRequest) return false;
      response.setHeader('Content-Type', 'application/json');
      if (couponRequest) {
        let body = '';
        for await (const chunk of request) body += chunk;
        const payload = JSON.parse(body);
        state.couponRequests.push(payload);
        if (state.failCoupon) response.writeHead(503).end(JSON.stringify({ message: 'Temporary failure' }));
        else if (state.expiredCoupon) response.writeHead(400).end(JSON.stringify({ message: 'Mã giảm giá đã hết hạn.' }));
        else if (payload.code !== 'SAVE10') response.writeHead(400).end(JSON.stringify({ message: 'Mã giảm giá không hợp lệ.' }));
        else response.end(JSON.stringify({ code: payload.code, discountAmount: payload.subtotal / 10, totalAmount: payload.subtotal * .9 }));
        return true;
      }
      if (request.headers.authorization !== 'Bearer customer-test-token') {
        response.writeHead(403).end(JSON.stringify({ message: 'Không có quyền truy cập.' }));
        return true;
      }
      if (profileRequest) {
        state.profileRequests++;
        if (state.holdProfile) await new Promise(resolve => heldProfiles.push(resolve));
        if (state.failProfile) response.writeHead(500).end(JSON.stringify({ message: 'Test profile error' }));
        else response.end(JSON.stringify({ success: true, user: state.profile }));
        return true;
      }
      let body = '';
      for await (const chunk of request) body += chunk;
      const payload = JSON.parse(body);
      if (momoLinkRequest) {
        state.paymentRequests.push(payload);
        response.writeHead(502).end(JSON.stringify({ message: 'Test MoMo unavailable' }));
        return true;
      }
      state.orders.push(payload);
      const items = [...cartItems.values()];
      const subtotal = items.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
      const discountAmount = payload.couponCode === 'SAVE10' ? subtotal / 10 : 0;
      response.end(JSON.stringify({ id: 41, ...payload, subtotal, discountAmount, totalAmount: subtotal - discountAmount, items }));
      cartItems.clear();
      return true;
    },
  };
}
