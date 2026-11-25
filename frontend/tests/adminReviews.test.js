import assert from 'node:assert/strict';
import test from 'node:test';
import { listAdminReviews, listReviewProducts, setAdminReviewVisibility, deleteAdminReview } from '../src/services/adminReviewsApi.js';

const review = { id: 1, productId: 7, productName: 'iPhone', userName: 'Khách hàng', rating: 4, isVisible: false, createdAt: '2026-11-24T10:00:00Z' };
const page = { items: [review], totalCount: 1, page: 1, pageSize: 10, totalPages: 1,
  visibleCount: 0, hiddenCount: 1, averageRating: 4, selectedProduct: null };

test('Admin review requests include authorization and all per-product filters, including hidden status', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const query = new URL(url, 'http://localhost').searchParams;
    assert.equal(query.get('productId'), '7'); assert.equal(query.get('isVisible'), 'false');
    assert.equal(query.get('rating'), '4'); assert.equal(query.get('keyword'), 'máy tốt');
    assert.equal(options.headers.Authorization, 'Bearer admin-token');
    return Response.json(page);
  });
  assert.equal((await listAdminReviews('admin-token', { productId: 7, isVisible: false, rating: 4, keyword: ' máy tốt ' })).hiddenCount, 1);
});
test('Admin review page rejects incomplete lists and invalid summaries', async t => {
  const fetch = t.mock.method(globalThis, 'fetch');
  for (const data of [{ ...page, items: [] }, { ...page, visibleCount: 1 }, { ...page, averageRating: 6 }, { ...page, items: [{ ...review, rating: 0 }] }]) {
    fetch.mock.mockImplementation(async () => Response.json(data));
    await assert.rejects(listAdminReviews('token'), /không hợp lệ/);
  }
});
test('Product browsing preserves empty product counts and server pagination', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ items: [{ id: 7, name: 'iPhone', reviewCount: 0 }], totalCount: 1, page: 1, pageSize: 20, totalPages: 1 }));
  assert.equal((await listReviewProducts('token')).items[0].reviewCount, 0);
});
test('Admin moderation uses PATCH visibility and DELETE with the expected contracts', async t => {
  const methods = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    methods.push(options.method);
    if (options.method === 'PATCH') { assert.ok(url.endsWith('/1/visibility')); assert.deepEqual(JSON.parse(options.body), { isVisible: false }); return Response.json(review); }
    assert.equal(options.body, undefined); return new Response(null, { status: 204 });
  });
  await setAdminReviewVisibility('token', 1, false); await deleteAdminReview('token', 1);
  assert.deepEqual(methods, ['PATCH', 'DELETE']);
});
test('Missing or insufficient admin authorization never becomes an empty success', async t => {
  await assert.rejects(listAdminReviews(''), error => error.status === 401);
  t.mock.method(globalThis, 'fetch', async () => Response.json({}, { status: 403 }));
  await assert.rejects(listAdminReviews('customer-token'), error => error.status === 403);
});
