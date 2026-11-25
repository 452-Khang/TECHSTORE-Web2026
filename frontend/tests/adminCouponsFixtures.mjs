export function createAdminCouponsFixtures() {
  const now = Date.now();
  const date = days => new Date(now + days * 86400000).toISOString();
  const coupons = Array.from({ length: 23 }, (_, index) => ({ id: index + 1, code: `TECH${String(index + 1).padStart(2, '0')}`,
    description: index === 0 ? 'Ưu đãi phụ kiện' : `Chương trình ưu đãi ${index + 1}`, discountType: index % 2 ? 'fixed' : 'percent',
    discountValue: index % 2 ? 50000 : 10, minOrderAmount: 300000, maxDiscountAmount: index % 2 ? null : 100000,
    startsAt: date(index % 4 === 1 ? 2 : -10), expiresAt: date(index % 4 === 2 ? -1 : 30), usageLimit: index % 2 ? 100 : null,
    isActive: index % 4 !== 3 }));
  const state = { failList: false, failMutation: false, listStatus: 200, mutations: [] };
  async function handle(request, response, url) {
    const customerCheck = url.pathname === '/api/coupons/check';
    if (!url.pathname.startsWith('/api/admin/coupons') && !customerCheck) return false;
    response.setHeader('Content-Type', 'application/json');
    const send = (status, data) => { response.writeHead(status).end(data == null ? undefined : JSON.stringify(data)); return true; };
    if (!customerCheck && request.headers.authorization !== 'Bearer admin-test-token') return send(request.headers.authorization ? 403 : 401, { message: 'Không có quyền quản trị.' });
    if (request.method === 'GET') {
      if (state.failList || state.listStatus !== 200) return send(state.failList ? 500 : state.listStatus, { message: 'Không thể tải danh sách.' });
      return send(200, coupons);
    }
    let raw = ''; for await (const chunk of request) raw += chunk;
    const values = raw ? JSON.parse(raw) : null;
    if (customerCheck) {
      const coupon = coupons.find(item => item.code === values.code && item.isActive);
      if (!coupon || Date.parse(coupon.startsAt) > Date.now() || Date.parse(coupon.expiresAt) < Date.now() || values.subtotal < coupon.minOrderAmount) return send(400, { message: 'Mã giảm giá không hợp lệ hoặc chưa đủ điều kiện.' });
      const discount = coupon.discountType === 'percent' ? values.subtotal * coupon.discountValue / 100 : coupon.discountValue;
      const discountAmount = Math.min(discount, coupon.maxDiscountAmount ?? Infinity, values.subtotal);
      return send(200, { code: coupon.code, discountAmount, totalAmount: values.subtotal - discountAmount });
    }
    const id = Number(url.pathname.split('/')[4]);
    state.mutations.push({ method: request.method, id, values });
    if (state.failMutation) return send(500, { message: 'Không thể lưu phiếu.' });
    const index = coupons.findIndex(coupon => coupon.id === id);
    if (request.method !== 'POST' && index === -1) return send(404, { message: 'Không tìm thấy mã giảm giá.' });
    if (request.method === 'DELETE') { coupons.splice(index, 1); return send(204); }
    if (coupons.some(item => item.id !== id && item.code === values.code.trim().toUpperCase())) return send(409, { message: 'Mã giảm giá đã tồn tại.' });
    const saved = { ...values, code: values.code.trim().toUpperCase(), id: request.method === 'POST' ? Math.max(...coupons.map(coupon => coupon.id), 0) + 1 : id };
    if (request.method === 'POST') coupons.unshift(saved); else coupons[index] = saved;
    return send(request.method === 'POST' ? 201 : 200, saved);
  }
  return { coupons, state, handle };
}
