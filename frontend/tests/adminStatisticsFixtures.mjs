import { orderStatusLabels } from '../src/services/orderStatus.js';

export function createAdminStatisticsFixtures() {
  const revenue = [12500000, 18200000, 15600000, 0, 28400000, 32100000, 29400000, 36700000, 41200000, 38500000, 46800000, 52300000];
  const counts = { pending: 18, confirmed: 9, shipping: 12, delivered: 8, completed: 56, cancelled: 7, returned: 2 };
  const data = {
    periodStart: '2025-12-01T00:00:00Z', periodEnd: '2026-11-25T12:00:00Z',
    monthlyRevenue: revenue.map((amount, index) => ({ year: index === 0 ? 2025 : 2026, month: index === 0 ? 12 : index, revenue: amount })),
    topProducts: [
      { productId: 101, productName: 'Tai nghe Sony WH-1000XM5 chống ồn không dây', quantitySold: 135 },
      { productId: 108, productName: 'Samsung Galaxy A55 5G', quantitySold: 98 },
      { productId: 104, productName: 'Chuột Logitech MX Master 3S', quantitySold: 74 },
      { productId: 106, productName: 'Ổ cứng SSD Samsung 990 EVO 1TB', quantitySold: 52 },
      { productId: 102, productName: 'Laptop ASUS TUF Gaming F15', quantitySold: 41 },
    ],
    ordersByStatus: Object.entries(orderStatusLabels).map(([code, status]) => ({ code, status, count: counts[code] })),
  };
  const pending = [];
  const state = { mode: 'data', status: 200, hold: false, requests: [] };
  const release = () => { state.hold = false; pending.splice(0).forEach(resolve => resolve()); };
  async function handle(request, response, url) {
    if (url.pathname !== '/api/admin/statistics/overview') return false;
    response.setHeader('Content-Type', 'application/json');
    state.requests.push({ method: request.method, authorization: request.headers.authorization });
    if (request.headers.authorization !== 'Bearer admin-test-token') {
      response.writeHead(request.headers.authorization ? 403 : 401).end(JSON.stringify({ message: 'Không có quyền quản trị.' })); return true;
    }
    if (state.hold) await new Promise(resolve => pending.push(resolve));
    if (state.status !== 200) { response.writeHead(state.status).end(JSON.stringify({ message: 'Test statistics error' })); return true; }
    const result = state.mode === 'empty' ? { ...data, topProducts: [], monthlyRevenue: data.monthlyRevenue.map(item => ({ ...item, revenue: 0 })), ordersByStatus: data.ordersByStatus.map(item => ({ ...item, count: 0 })) }
      : state.mode === 'malformed' ? { ...data, monthlyRevenue: data.monthlyRevenue.slice(0, 11) } : data;
    response.end(JSON.stringify(result)); return true;
  }
  return { data, state, handle, release };
}
