import { productPageSize, productSortOptions, validatePriceRange } from './catalogQuery.js';

const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const invalidResponse = 'Dữ liệu sản phẩm từ máy chủ chưa đúng định dạng. Vui lòng thử lại.';

export class ProductApiError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ProductApiError';
  }
}

async function getJson(path, signal) {
  const requestSignal = signal
    ? AbortSignal.any([signal, AbortSignal.timeout(15000)])
    : AbortSignal.timeout(15000);
  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      headers: { Accept: 'application/json' },
      signal: requestSignal,
    });
    const payload = await response.json().catch((error) => {
      if (requestSignal.aborted) throw error;
      return null;
    });
    if (!response.ok || payload?.success === false) {
      throw new ProductApiError(response.status < 500 && typeof payload?.message === 'string'
        ? payload.message
        : 'Không thể tải dữ liệu sản phẩm. Vui lòng thử lại.');
    }
    if (!payload || typeof payload !== 'object') throw new ProductApiError(invalidResponse);
    return payload.data ?? payload;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof ProductApiError) throw error;
    throw new ProductApiError(requestSignal.aborted
      ? 'Kết nối mất quá nhiều thời gian. Vui lòng thử lại.'
      : 'Không thể kết nối đến máy chủ. Vui lòng thử lại.');
  }
}

function validId(value) {
  return (typeof value === 'string' && value.trim() !== '')
    || (Number.isSafeInteger(value) && value > 0);
}

function normalizeProduct(product) {
  if (!product || !validId(product.id) || typeof product.name !== 'string' || !product.name.trim()
    || !Number.isFinite(product.price) || product.price < 0) {
    throw new ProductApiError(invalidResponse);
  }
  return {
    id: product.id,
    slug: typeof product.slug === 'string' && product.slug.trim() ? product.slug : String(product.id),
    name: product.name,
    price: product.price,
    image: typeof product.imageUrl === 'string' ? product.imageUrl : '',
    imageAlt: product.name,
    ...(validId(product.categoryId) ? { categoryId: String(product.categoryId) } : {}),
    ...(typeof product.categorySlug === 'string' ? { categorySlug: product.categorySlug } : {}),
    ...(typeof product.categoryName === 'string' ? { categoryLabel: product.categoryName } : {}),
    ...(Number.isSafeInteger(product.stock) && product.stock >= 0 ? { stock: product.stock } : {}),
    ...(Number.isFinite(product.originalPrice) && product.originalPrice > product.price
      ? { originalPrice: product.originalPrice } : {}),
    ...(Number.isSafeInteger(product.sold) && product.sold >= 0 ? { sold: product.sold } : {}),
  };
}

/** Tìm kiếm và phân trang do server xử lý, 12 sản phẩm/trang. */
async function search(keyword = '', categoryId = '', minPrice = '', maxPrice = '', sort = 'newest', page = 1, { signal } = {}) {
  const priceError = validatePriceRange(String(minPrice ?? ''), String(maxPrice ?? ''));
  if (priceError) throw new ProductApiError(priceError);
  if (!Number.isSafeInteger(page) || page < 1) throw new ProductApiError('Số trang chưa hợp lệ.');
  if (!productSortOptions.some(({ value }) => value === sort)) throw new ProductApiError('Cách sắp xếp chưa hợp lệ.');
  const params = new URLSearchParams({ sort, page: String(page), pageSize: String(productPageSize) });
  for (const [name, value] of Object.entries({ keyword: keyword.trim(), categoryId, minPrice, maxPrice })) {
    if (value !== '' && value != null) params.set(name, String(value));
  }
  const data = await getJson(`/products?${params}`, signal);
  if (!Array.isArray(data.items) || !Number.isSafeInteger(data.totalCount) || data.totalCount < 0
    || data.page !== page || data.pageSize !== productPageSize) {
    throw new ProductApiError(invalidResponse);
  }
  const expectedLength = Math.min(productPageSize, Math.max(0, data.totalCount - (page - 1) * productPageSize));
  if (data.items.length !== expectedLength) throw new ProductApiError(invalidResponse);
  const items = data.items.map(normalizeProduct);
  if (new Set(items.map((item) => String(item.id))).size !== items.length) throw new ProductApiError(invalidResponse);
  return { items, totalCount: data.totalCount, page, pageSize: productPageSize };
}

async function getCategories({ signal } = {}) {
  const data = await getJson('/categories', signal);
  if (!Array.isArray(data) || data.some((item) => !item || !validId(item.id)
    || typeof item.name !== 'string' || !item.name.trim())) throw new ProductApiError(invalidResponse);
  if (new Set(data.map((item) => String(item.id))).size !== data.length) throw new ProductApiError(invalidResponse);
  return data.map(({ id, name, slug }) => ({ id: String(id), name, slug }));
}

export const ProductService = { search, getCategories };
