const baseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class CategoryApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'CategoryApiError';
    this.status = status;
  }
}

async function requestCategory(path, token, { method = 'GET', body, signal } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  if (signal?.aborted) controller.abort();

  let response;
  try {
    response = await fetch(`${baseUrl}/admin/categories${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: 'no-store',
      signal: controller.signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new CategoryApiError('Không thể kết nối API danh mục. Kiểm tra BackendApi đang chạy.');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    
const message =
  response.status === 401
    ? 'Phiên đăng nhập đã hết hạn.'
    : response.status === 403
      ? 'Chỉ quản trị viên mới được thao tác.'
      : data?.message ||
        `API danh mục trả về lỗi HTTP ${response.status}. Kiểm tra Terminal Backend.`;

    throw new CategoryApiError(message, response.status);
  }
  return data;
}

export function listAdminCategories(token, signal) {
  return requestCategory('', token, { signal });
}

export function createAdminCategory(token, payload) {
  return requestCategory('', token, { method: 'POST', body: payload });
}

export function updateAdminCategory(token, id, payload) {
  return requestCategory(`/${id}`, token, { method: 'PUT', body: payload });
}

export function deleteAdminCategory(token, id) {
  return requestCategory(`/${id}`, token, { method: 'DELETE' });
}
