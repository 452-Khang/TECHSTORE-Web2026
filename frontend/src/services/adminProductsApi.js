const apiBase = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class ProductApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ProductApiError';
    this.status = status;
  }
}

async function requestProduct(path, token, { method = 'GET', data, file, signal } = {}) {
  const headers = { Accept: 'application/json', Authorization: `Bearer ${token}` };
  let body;
  if (file) {
    const form = new FormData();
    form.append('file', file);
    body = form;
    // Không tự khai Content-Type: trình duyệt phải đặt multipart boundary.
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
        : response.status === 413 ? 'Ảnh vượt giới hạn dung lượng 2 MB.'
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
export const createAdminProduct = (token, values) => requestProduct('', token, { method: 'POST', data: values });
export const updateAdminProduct = (token, id, values) => requestProduct(`/${id}`, token, { method: 'PUT', data: values });
export const setAdminProductVisibility = (token, id, isVisible) => requestProduct(`/${id}/visibility`, token, { method: 'PATCH', data: { isVisible } });
export const deleteAdminProduct = (token, id) => requestProduct(`/${id}`, token, { method: 'DELETE' });
export const uploadAdminProductImage = (token, id, file) => requestProduct(`/${id}/image`, token, { method: 'POST', file });
