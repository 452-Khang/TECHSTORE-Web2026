import assert from 'node:assert/strict';
import test from 'node:test';
import { loadReviews, loadReviewEligibility, submitReview } from '../src/components/product-detail/reviewService.js';

const review = (id, rating = 4) => ({ id, productId: 3, orderItemId: id + 100,
  userName: 'Khách đã mua', rating, comment: 'Sản phẩm đúng mô tả.', createdAt: '2026-11-24T10:00:00' });
const page = (items, totalCount = items.length, currentPage = 1, averageRating = totalCount ? 4 : null) =>
  ({ items, totalCount, averageRating, page: currentPage, pageSize: 50 });

test('Reviews come from the API and allow a rating without a comment', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url, '/api/products/3/reviews?page=1&pageSize=50');
    return Response.json(page([{ ...review(1), comment: null }]));
  });
  const data = await loadReviews(3);
  assert.equal(data.totalCount, 1);
  assert.equal(data.averageRating, 4);
  assert.equal(data.reviews[0].name, 'Khách đã mua');
  assert.equal(data.reviews[0].content, '');
  assert.equal(data.reviews[0].createdAt, '2026-11-24T10:00:00Z');
});

test('All review pages are loaded so filters never use only the first page', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls.push(url);
    return Response.json(url.includes('page=1&')
      ? page(Array.from({ length: 50 }, (_, i) => review(i + 1)), 51)
      : page([review(51)], 51, 2));
  });
  const data = await loadReviews(3);
  assert.equal(calls.length, 2);
  assert.equal(data.reviews.length, 51);
  assert.equal(data.totalCount, 51);
});

test('No persisted reviews means zero count and no invented average', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json(page([])));
  assert.deepEqual(await loadReviews(3), { reviews: [], totalCount: 0, averageRating: null });
});

test('Network/server failures do not become an empty review list', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('offline'); });
  await assert.rejects(loadReviews(3), /Không thể kết nối/);
  fetch.mock.mockImplementation(async () => Response.json({ message: 'Internal details' }, { status: 500 }));
  await assert.rejects(loadReviews(3), /Chưa thể tải/);
});

test('Malformed or incomplete pages cannot produce misleading counts', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch');
  for (const payload of [page([review(1, 6)]), page([], 1), page([review(1)], 1, 1, null)]) {
    fetch.mock.mockImplementation(async () => Response.json(payload));
    await assert.rejects(loadReviews(3), /chưa đúng định dạng/);
  }
});

test('Guest users can read reviews without requesting private APIs', async (t) => {
  t.mock.method(globalThis, 'fetch', () => { throw new Error('Unexpected request'); });
  assert.deepEqual(await loadReviewEligibility(3), { submitted: false, orderItemId: null });
  await assert.rejects(submitReview(3, { rating: 5, content: 'Test' }), /đăng nhập/);
});

test('Review submission selects a completed purchase of this product only', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer sample-token');
    return Response.json(url.endsWith('/reviews/mine') ? [] : { data: [
      { status: 'pending', items: [{ productId: 3, orderItemId: 1 }] },
      { status: 'returned', items: [{ productId: 3, orderItemId: 2 }] },
      { status: 'completed', items: [{ productId: 9, orderItemId: 3 }, { productId: 3, orderItemId: 4 }] },
    ] });
  });
  assert.deepEqual(await loadReviewEligibility(3, 'sample-token'), { submitted: false, orderItemId: 4 });
});

test('Existing reviews disable another submission even with another purchase', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => Response.json(url.endsWith('/reviews/mine')
    ? [review(1)] : { data: [{ status: 'completed', items: [{ productId: 3, orderItemId: 4 }] }] }));
  assert.deepEqual(await loadReviewEligibility(3, 'sample-token'), { submitted: true, orderItemId: null });
});

test('Submitting sends the backend contract with token and persisted order item', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/reviews');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Authorization, 'Bearer sample-token');
    assert.deepEqual(JSON.parse(options.body), { orderItemId: 101, rating: 4, comment: 'Sản phẩm đúng mô tả.' });
    return Response.json(review(1), { status: 201 });
  });
  const result = await submitReview(3, { rating: 4, content: '  Sản phẩm đúng mô tả.  ' },
    { token: 'sample-token', orderItemId: 101 });
  assert.equal(result.id, '1');
});

test('Backend eligibility errors are shown instead of saving in the browser', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json(
    { message: 'Chỉ được đánh giá sản phẩm trong đơn hàng đã hoàn thành.' }, { status: 409 }));
  await assert.rejects(submitReview(3, { rating: 4, content: 'Test' }, { token: 'sample-token', orderItemId: 101 }), /đã hoàn thành/);
});
