const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class CategoryApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'CategoryApiError';
    this.status = status;
  }
}

async function requestCategory(path, token, { method = 'GET', body, signal } = {}) {
  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${apiBaseUrl}/admin/categories${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
      cache: 'no-store',
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new CategoryApiError(error?.name === 'TimeoutError'
      ? 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.'
      : 'Không thể kết nối API danh mục. Kiểm tra Backend đang chạy.');
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const message = response.status === 401
      ? 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.'
      : response.status === 403
        ? 'Chỉ quản trị viên mới được quản lý danh mục.'
        : (typeof data?.message === 'string' && data.message) ||
          `API danh mục trả về HTTP ${response.status}. Kiểm tra Terminal Backend.`;
    throw new CategoryApiError(message, response.status);
  }
  return data;
}

export const listAdminCategories = (token, signal) =>
  requestCategory('', token, { signal });

export const createAdminCategory = (token, values) =>
  requestCategory('', token, { method: 'POST', body: values });

export const updateAdminCategory = (token, id, values) =>
  requestCategory(`/${id}`, token, { method: 'PUT', body: values });

export const deleteAdminCategory = (token, id) =>
  requestCategory(`/${id}`, token, { method: 'DELETE' });
