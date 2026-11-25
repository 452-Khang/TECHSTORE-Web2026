const apiBase = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class AdminReviewApiError extends Error {
  constructor(message, status = 0) { super(message); this.status = status; }
}

async function request(path, token, { method = 'GET', body, signal } = {}) {
  if (!token) throw new AdminReviewApiError('Vui lòng đăng nhập bằng tài khoản quản trị.', 401);
  let response;
  try {
    response = await fetch(`${apiBase}/admin/reviews${path}`, {
      method, cache: 'no-store',
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AdminReviewApiError('Không thể kết nối máy chủ. Vui lòng thử lại.');
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new AdminReviewApiError(response.status === 401 ? 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.'
    : response.status === 403 ? 'Chỉ quản trị viên mới được quản lý đánh giá.'
      : data?.message || 'Không thể xử lý đánh giá. Vui lòng thử lại.', response.status);
  if (response.status !== 204 && (!data || typeof data !== 'object'))
    throw new AdminReviewApiError('Dữ liệu đánh giá từ máy chủ không hợp lệ.');
  return data;
}

function validatePage(data, pageSize) {
  if (!Array.isArray(data?.items) || !Number.isSafeInteger(data.totalCount) || data.totalCount < 0
    || !Number.isSafeInteger(data.page) || data.page < 1 || data.pageSize !== pageSize
    || data.totalPages !== Math.max(1, Math.ceil(data.totalCount / pageSize)) || data.page > data.totalPages
    || data.items.length !== Math.min(pageSize, Math.max(0, data.totalCount - (data.page - 1) * pageSize)))
    throw new AdminReviewApiError('Dữ liệu phân trang đánh giá không hợp lệ.');
  return data;
}

export async function listAdminReviews(token, { productId = '', keyword = '', rating = '', isVisible = '', page = 1, pageSize = 10 } = {}, signal) {
  const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  for (const [key, value] of Object.entries({ productId, keyword: keyword.trim(), rating, isVisible })) {
    if (value !== '' && value != null) query.set(key, String(value));
  }
  const data = validatePage(await request(`?${query}`, token, { signal }), pageSize);
  if (!Number.isSafeInteger(data.visibleCount) || data.visibleCount < 0 || !Number.isSafeInteger(data.hiddenCount)
    || data.hiddenCount < 0 || data.visibleCount + data.hiddenCount !== data.totalCount
    || (data.totalCount === 0 ? data.averageRating !== null : !Number.isFinite(data.averageRating) || data.averageRating < 1 || data.averageRating > 5)
    || data.items.some(item => !Number.isSafeInteger(item.id) || item.id < 1 || !Number.isSafeInteger(item.productId)
      || typeof item.productName !== 'string' || typeof item.userName !== 'string' || typeof item.isVisible !== 'boolean'
      || !Number.isInteger(item.rating) || item.rating < 1 || item.rating > 5 || !Number.isFinite(Date.parse(item.createdAt))))
    throw new AdminReviewApiError('Dữ liệu đánh giá từ máy chủ không hợp lệ.');
  return data;
}

export async function listReviewProducts(token, { keyword = '', page = 1, pageSize = 20 } = {}, signal) {
  const query = new URLSearchParams({ keyword: keyword.trim(), page: String(page), pageSize: String(pageSize) });
  const data = validatePage(await request(`/products?${query}`, token, { signal }), pageSize);
  if (data.items.some(item => !Number.isSafeInteger(item.id) || item.id < 1 || typeof item.name !== 'string'
    || !Number.isSafeInteger(item.reviewCount) || item.reviewCount < 0))
    throw new AdminReviewApiError('Danh sách sản phẩm từ máy chủ không hợp lệ.');
  return data;
}

export const setAdminReviewVisibility = (token, id, isVisible, signal) =>
  request(`/${encodeURIComponent(id)}/visibility`, token, { method: 'PATCH', body: { isVisible }, signal });
export const deleteAdminReview = (token, id, signal) => request(`/${encodeURIComponent(id)}`, token, { method: 'DELETE', signal });
