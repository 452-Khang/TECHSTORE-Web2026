const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const invalidResponse = 'Dữ liệu đánh giá chưa đúng định dạng. Vui lòng thử lại.';

export const cleanReviewText = (value) => value.replace(/\r\n?/g, '\n').trim()
  .replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n');

async function request(path, { signal, token, body, method = body ? 'POST' : 'GET' } = {}) {
  const requestSignal = signal
    ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000);
  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers: { Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: requestSignal, cache: 'no-store',
    });
    const data = response.status === 204 ? null : await response.json();
    if (!response.ok) throw new Error(response.status === 401
      ? 'Vui lòng đăng nhập lại để thao tác với đánh giá.'
      : response.status < 500 && data?.message ? data.message : 'Chưa thể tải hoặc lưu đánh giá. Vui lòng thử lại.');
    return data;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof TypeError || error instanceof SyntaxError || requestSignal.aborted)
      throw new Error('Không thể kết nối hoặc đọc dữ liệu đánh giá. Vui lòng thử lại.');
    throw error;
  }
}

function normalizeReview(item) {
  if (!item || !Number.isSafeInteger(item.id) || item.id <= 0
    || typeof item.userName !== 'string' || !item.userName.trim()
    || !Number.isInteger(item.rating) || item.rating < 1 || item.rating > 5
    || (item.comment != null && typeof item.comment !== 'string')
    || !Number.isFinite(Date.parse(item.createdAt))) throw new Error(invalidResponse);
  const createdAt = /(?:Z|[+-]\d{2}:\d{2})$/i.test(item.createdAt) ? item.createdAt : `${item.createdAt}Z`;
  return { id: String(item.id), name: item.userName, rating: item.rating,
    content: item.comment ?? '', createdAt };
}

export async function loadReviews(productId, { signal } = {}) {
  const reviews = [];
  let totalCount;
  let averageRating;
  // Load every API page so star filters and distribution cover every review.
  for (let page = 1; ; page++) {
    const data = await request(`/products/${encodeURIComponent(productId)}/reviews?page=${page}&pageSize=50`, { signal });
    if (!Array.isArray(data?.items) || !Number.isSafeInteger(data.totalCount) || data.totalCount < 0
      || data.page !== page || data.pageSize !== 50
      || (data.totalCount === 0 ? data.averageRating !== null
        : !Number.isFinite(data.averageRating) || data.averageRating < 1 || data.averageRating > 5)
      || data.items.length !== Math.min(50, Math.max(0, data.totalCount - (page - 1) * 50))
      || (totalCount !== undefined && data.totalCount !== totalCount)) throw new Error(invalidResponse);
    totalCount = data.totalCount;
    averageRating = data.averageRating;
    reviews.push(...data.items.map(normalizeReview));
    if (reviews.length >= totalCount) break;
  }
  if (new Set(reviews.map((review) => review.id)).size !== totalCount) throw new Error(invalidResponse);
  return { reviews, totalCount, averageRating };
}

export async function loadReviewEligibility(productId, token, { signal } = {}) {
  if (!token) return { submitted: false, orderItemId: null, ownedReviewIds: [] };
  const mine = await request('/reviews/mine', { token, signal });
  if (!Array.isArray(mine)) throw new Error(invalidResponse);
  const ownReviews = mine.filter((review) => String(review.productId) === String(productId)).map(normalizeReview);
  const submitted = ownReviews.length > 0;
  // Existing authors can manage their reviews without loading purchase eligibility again.
  if (submitted) return { submitted: true, orderItemId: null, ownedReviewIds: ownReviews.map((review) => review.id) };
  const orders = await request('/my-orders', { token, signal });
  if (!Array.isArray(orders?.data)) throw new Error(invalidResponse);
  const orderItem = orders.data
    .filter((order) => ['completed', 'Hoàn thành', 'Hoàn tất'].includes(order.status))
    .flatMap((order) => order.items ?? [])
    .find((item) => String(item.productId) === String(productId) && Number.isSafeInteger(item.orderItemId) && item.orderItemId > 0);
  return { submitted, orderItemId: submitted ? null : orderItem?.orderItemId ?? null,
    ownedReviewIds: ownReviews.map((review) => review.id) };
}

export async function submitReview(productId, draft, { token, orderItemId, signal } = {}) {
  if (!token) throw new Error('Vui lòng đăng nhập để gửi đánh giá.');
  if (!orderItemId) throw new Error('Bạn chỉ có thể đánh giá sản phẩm trong đơn hàng đã hoàn thành.');
  if (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5)
    throw new Error('Vui lòng chọn số sao từ 1 đến 5.');
  const data = await request('/reviews', { token, signal,
    body: { orderItemId, rating: draft.rating, comment: cleanReviewText(draft.content) || null } });
  if (String(data.productId) !== String(productId)) throw new Error(invalidResponse);
  return normalizeReview(data);
}

export async function updateReview(productId, reviewId, draft, { token, signal } = {}) {
  if (!token) throw new Error('Vui lòng đăng nhập để sửa đánh giá.');
  if (!/^[1-9]\d*$/.test(String(reviewId))) throw new Error('Đánh giá không hợp lệ.');
  if (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5)
    throw new Error('Vui lòng chọn số sao từ 1 đến 5.');
  const data = await request(`/reviews/${encodeURIComponent(reviewId)}`, { token, signal, method: 'PUT',
    body: { rating: draft.rating, comment: cleanReviewText(draft.content) || null } });
  if (String(data.productId) !== String(productId) || String(data.id) !== String(reviewId)) throw new Error(invalidResponse);
  return normalizeReview(data);
}

export async function deleteReview(reviewId, { token, signal } = {}) {
  if (!token) throw new Error('Vui lòng đăng nhập để xóa đánh giá.');
  if (!/^[1-9]\d*$/.test(String(reviewId))) throw new Error('Đánh giá không hợp lệ.');
  await request(`/reviews/${encodeURIComponent(reviewId)}`, { token, signal, method: 'DELETE' });
}
