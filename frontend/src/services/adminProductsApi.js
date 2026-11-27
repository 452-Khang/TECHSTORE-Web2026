const apiBase = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class ProductApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ProductApiError';
    this.status = status;
  }
}

async function requestProduct(path, token, { method = 'GET', data, signal } = {}) {
  const headers = { Accept: 'application/json', Authorization: `Bearer ${token}` };
  let body;
  if (data instanceof FormData) {
    body = data;
  } else if (data !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(data);
  }

  let response;
  try {
    response = await fetch(`${apiBase}/admin/products${path}`, {
      method, headers, body, signal,
      cache: 'no-store',
    });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    throw new ProductApiError('Không thể kết nối API sản phẩm. Kiểm tra Backend đang chạy.');
  }

  const result = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const msg = response.status === 401 ? 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.'
      : response.status === 403 ? 'Chỉ Admin mới được quản lý sản phẩm.'
        : response.status === 413 ? 'Dữ liệu tải lên quá lớn. Mỗi ảnh được tối đa 2 MB.'
          : result?.message || `API sản phẩm trả về HTTP ${response.status}.`;
    throw new ProductApiError(msg, response.status);
  }
  return result;
}

// TM-12 ngày 8: backend lọc, đếm và phân trang, không lấy toàn bộ bảng.
export async function listAdminProducts(token, { keyword = '', categoryId = '', page = 1, pageSize = 10 } = {}, signal) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (keyword.trim()) params.set('keyword', keyword.trim());
  if (categoryId !== '' && categoryId != null) params.set('categoryId', String(categoryId));
  const result = await requestProduct(`?${params.toString()}`, token, { signal });
  if (!Array.isArray(result?.items) || !Number.isInteger(result.totalCount) || result.totalCount < 0 ||
      !Number.isInteger(result.page) || result.page < 1 || result.pageSize !== pageSize ||
      result.totalPages !== Math.max(1, Math.ceil(result.totalCount / pageSize)) ||
      result.page > result.totalPages || result.items.length > pageSize) {
    throw new ProductApiError('Dữ liệu phân trang sản phẩm không hợp lệ. Kiểm tra phiên bản Backend.');
  }
  return result;
}
function saveAdminProduct(path, token, method, values, { thumbnail, gallery = [] } = {}) {
  if (!thumbnail && !gallery.length) return requestProduct(path, token, { method, data: values });
  const form = new FormData();
  form.append('product', JSON.stringify(values));
  if (thumbnail) form.append('thumbnail', thumbnail);
  for (const file of gallery) form.append('gallery', file);
  return requestProduct(`${path}/with-images`, token, { method, data: form });
}

export const createAdminProduct = (token, values, images) => saveAdminProduct('', token, 'POST', values, images);
export const updateAdminProduct = (token, id, values, images) => saveAdminProduct(`/${id}`, token, 'PUT', values, images);
export const setAdminProductVisibility = (token, id, isVisible) => requestProduct(`/${id}/visibility`, token, { method: 'PATCH', data: { isVisible } });
export const deleteAdminProduct = (token, id) => requestProduct(`/${id}`, token, { method: 'DELETE' });
export function uploadAdminProductImage(token, id, file) {
  const form = new FormData();
  form.append('file', file);
  return requestProduct(`/${id}/image`, token, { method: 'POST', data: form });
}

export const adminProductImageUrl = path => /^https?:\/\//i.test(apiBase) ? new URL(path, apiBase).href : path;
