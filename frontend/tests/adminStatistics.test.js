import assert from 'node:assert/strict';
import test from 'node:test';
import { getAdminStatistics, AdminStatisticsApiError } from '../src/services/adminStatisticsApi.js';
import { orderStatusLabels } from '../src/services/orderStatus.js';

const overview = () => ({
  periodStart: '2025-12-01T00:00:00Z', periodEnd: '2026-11-25T12:00:00Z',
  monthlyRevenue: Array.from({ length: 12 }, (_, index) => ({ year: index === 0 ? 2025 : 2026, month: index === 0 ? 12 : index, revenue: index * 100000 })),
  topProducts: [{ productId: 7, productName: 'Sản phẩm từ cơ sở dữ liệu', quantitySold: 3 }],
  ordersByStatus: Object.entries(orderStatusLabels).map(([code, status]) => ({ code, status, count: code === 'completed' ? 3 : 0 })),
});

test('Admin statistics loads the protected overview and preserves all 12 months, rankings and zero states', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(overview()));
  const result = await getAdminStatistics('admin-token');
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, '/api/admin/statistics/overview');
  assert.equal(options.headers.Authorization, 'Bearer admin-token');
  assert.equal(options.cache, 'no-store');
  assert.equal(result.monthlyRevenue.length, 12);
  assert.equal(result.monthlyRevenue[0].revenue, 0);
  assert.equal(result.topProducts[0].quantitySold, 3);
  assert.equal(result.ordersByStatus.find(item => item.code === 'pending').count, 0);
  assert.equal(result.periodEnd, '2026-11-25T12:00:00.000Z');
});

test('Admin statistics keeps an empty database as zero revenue and an empty ranking', async t => {
  const data = overview(); data.monthlyRevenue.forEach(month => { month.revenue = 0; }); data.topProducts = []; data.ordersByStatus.forEach(item => { item.count = 0; });
  t.mock.method(globalThis, 'fetch', async () => Response.json(data));
  const result = await getAdminStatistics('admin-token');
  assert.equal(result.monthlyRevenue.reduce((sum, item) => sum + item.revenue, 0), 0);
  assert.deepEqual(result.topProducts, []);
});

test('Incomplete months, duplicate products, invalid amounts and missing statuses cannot become a report', async t => {
  const fetch = t.mock.method(globalThis, 'fetch');
  const samples = [null, { ...overview(), monthlyRevenue: [] }, { ...overview(), periodEnd: 'invalid' },
    { ...overview(), topProducts: [{ productId: 1, productName: 'A', quantitySold: -1 }] },
    { ...overview(), ordersByStatus: [] }, { ...overview(), monthlyRevenue: overview().monthlyRevenue.map((item, index) => index === 0 ? { ...item, revenue: -1 } : item) },
    { ...overview(), monthlyRevenue: [...overview().monthlyRevenue.slice(0, 11), overview().monthlyRevenue[0]] },
    { ...overview(), topProducts: [...overview().topProducts, ...overview().topProducts] },
    { ...overview(), ordersByStatus: overview().ordersByStatus.map(item => ({ ...item, count: .5 })) }];
  for (const data of samples) {
    fetch.mock.mockImplementation(async () => Response.json(data));
    await assert.rejects(getAdminStatistics('admin-token'), AdminStatisticsApiError);
  }
});

test('Statistics permission, server and network errors are actionable and never return sample data', async t => {
  await assert.rejects(getAdminStatistics(''), error => error.status === 401);
  const fetch = t.mock.method(globalThis, 'fetch');
  for (const status of [401, 403, 500]) {
    fetch.mock.mockImplementation(async () => new Response('not json', { status }));
    await assert.rejects(getAdminStatistics('token'), error => error instanceof AdminStatisticsApiError && error.status === status);
  }
  fetch.mock.mockImplementation(async () => { throw new TypeError('offline'); });
  await assert.rejects(getAdminStatistics('token'), /Không thể kết nối/);
});

test('A cancelled statistics request propagates cancellation so the previous account cannot update the page', async t => {
  const controller = new AbortController();
  t.mock.method(globalThis, 'fetch', async () => { controller.abort(); throw controller.signal.reason; });
  await assert.rejects(getAdminStatistics('token', controller.signal), error => error.name === 'AbortError');
});
