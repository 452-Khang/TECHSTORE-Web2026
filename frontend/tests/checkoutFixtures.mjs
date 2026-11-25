export function createCheckoutFixtures(cartItems) {
  const heldProfiles = [];
  const state = {
    profile: { fullName: 'Nguyễn Văn An', phone: '0901234567', address: '123 Nguyễn Văn Cừ, TP.HCM', role: 'customer' },
    holdProfile: false, failProfile: false, profileRequests: 0, orders: [],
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
      if (!profileRequest && !orderRequest) return false;
      response.setHeader('Content-Type', 'application/json');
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
      state.orders.push(payload);
      const items = [...cartItems.values()];
      const totalAmount = items.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
      response.end(JSON.stringify({ id: 41, ...payload, totalAmount, items }));
      cartItems.clear();
      return true;
    },
  };
}
