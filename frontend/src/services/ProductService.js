import { productPageSize, validateCatalogQuery } from './catalogQuery.js';

const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const invalidResponse = 'Dữ liệu sản phẩm từ máy chủ chưa đúng định dạng. Vui lòng thử lại.';

export class ProductApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ProductApiError';
    this.status = status;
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
      cache: 'no-store',
    });
    const payload = await response.json().catch((error) => {
      if (requestSignal.aborted) throw error;
      return null;
    });
    if (!response.ok || payload?.success === false) {
      const validationMessage = payload?.errors && typeof payload.errors === 'object'
        ? Object.values(payload.errors).flat().find((message) => typeof message === 'string' && message.trim()) : '';
      const message = typeof payload?.message === 'string' && payload.message.trim() ? payload.message : validationMessage;
      throw new ProductApiError(response.status < 500 && message
        ? message : 'Không thể tải dữ liệu sản phẩm. Vui lòng thử lại.', response.status);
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
  if (product.images != null && (!Array.isArray(product.images)
    || product.images.some((path) => typeof path !== 'string' || !path.trim()))) {
    throw new ProductApiError(invalidResponse);
  }
  const secondaryImages = product.imagesUrl ?? product.images_url ?? [];
  if (!Array.isArray(secondaryImages) || secondaryImages.length > 3
    || secondaryImages.some((path) => typeof path !== 'string' || !path.trim())) {
    throw new ProductApiError(invalidResponse);
  }
  const resolveImage = (path) => /^https?:\/\//i.test(apiBaseUrl)
    ? new URL(path, new URL(apiBaseUrl).origin).href : path;
  const imagePath = [product.image, product.thumbnail, product.imagePath, product.imageUrl,
    product.images?.[0], secondaryImages[0]].find((value) => typeof value === 'string' && value.trim());
  const images = [...new Set([...(product.images ?? []), ...secondaryImages]
    .map((path) => resolveImage(path.trim())))];
  const stock = product.stockQuantity ?? product.stock;
  return {
    id: product.id,
    slug: typeof product.slug === 'string' && product.slug.trim() ? product.slug : String(product.id),
    name: product.name,
    price: product.price,
    image: typeof imagePath === 'string'
      ? resolveImage(imagePath.trim()) : '',
    images,
    imagesUrl: secondaryImages.map((path) => resolveImage(path.trim())),
    imageAlt: product.name,
    ...(validId(product.categoryId) ? { categoryId: String(product.categoryId) } : {}),
    ...(typeof product.categorySlug === 'string' ? { categorySlug: product.categorySlug } : {}),
    ...(typeof product.categoryName === 'string' ? { categoryLabel: product.categoryName } : {}),
    ...(Number.isSafeInteger(stock) && stock >= 0 ? { stock } : {}),
    ...(Number.isFinite(product.originalPrice) && product.originalPrice > product.price
      ? { originalPrice: product.originalPrice } : {}),
    ...(Number.isSafeInteger(product.sold) && product.sold >= 0 ? { sold: product.sold } : {}),
    ...(Number.isSafeInteger(product.reviewCount) && product.reviewCount >= 0 ? { reviewCount: product.reviewCount } : {}),
    ...(Number.isFinite(product.rating) && product.rating >= 1 && product.rating <= 5 ? { rating: product.rating } : {}),
    ...(typeof product.brand === 'string' ? { brand: product.brand } : {}),
    ...(typeof product.shortDescription === 'string' ? { shortDescription: product.shortDescription } : {}),
    ...(typeof product.description === 'string' ? { description: product.description } : {}),
    ...(product.specifications && typeof product.specifications === 'object' && !Array.isArray(product.specifications)
      ? { specifications: product.specifications } : {}),
    ...(typeof product.createdAt === 'string' ? { createdAt: product.createdAt } : {}),
  };
}

async function getHome({ signal } = {}) {
  const data = await getJson('/home', signal);
  if (!Array.isArray(data.categories) || !Array.isArray(data.discountedProducts)
    || !Array.isArray(data.bestSellingProducts) || !Array.isArray(data.newestProducts)
    || !Array.isArray(data.brands) || data.brands.some((brand) => typeof brand !== 'string' || !brand.trim())
    || (data.maximumDiscountPercent != null && (!Number.isFinite(data.maximumDiscountPercent)
      || data.maximumDiscountPercent <= 0 || data.maximumDiscountPercent > 100))) {
    throw new ProductApiError(invalidResponse);
  }
  const categories = data.categories.map((category) => {
    if (!category || !validId(category.id) || typeof category.name !== 'string' || !category.name.trim()
      || !Array.isArray(category.products) || !Number.isSafeInteger(category.totalCount)
      || category.totalCount < 0 || category.products.length !== Math.min(12, category.totalCount)) {
      throw new ProductApiError(invalidResponse);
    }
    const id = String(category.id);
    const slug = typeof category.slug === 'string' && category.slug.trim() ? category.slug : id;
    return { id, name: category.name, slug, totalCount: category.totalCount,
      products: category.products.map((product) => ({ ...normalizeProduct(product), categoryId: id,
        categorySlug: slug, categoryLabel: category.name })) };
  });
  if (new Set(categories.map(({ id }) => id)).size !== categories.length) throw new ProductApiError(invalidResponse);
  return { categories, discountedProducts: data.discountedProducts.map(normalizeProduct),
    bestSellingProducts: data.bestSellingProducts.map(normalizeProduct),
    newestProducts: data.newestProducts.map(normalizeProduct), brands: data.brands,
    maximumDiscountPercent: data.maximumDiscountPercent ?? null };
}

/** Tìm kiếm và phân trang do server xử lý, 12 sản phẩm/trang. */
async function search(keyword = '', categoryId = '', minPrice = '', maxPrice = '', sort = 'newest', page = 1, { signal, brands = [] } = {}) {
  const queryError = validateCatalogQuery({ keyword, categoryId, brands, minPrice, maxPrice, sort, page });
  if (queryError) throw new ProductApiError(queryError);
  const params = new URLSearchParams({ sort, page: String(page), pageSize: String(productPageSize) });
  for (const brand of [...new Set(brands)]) params.append('brands', brand.trim());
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

async function getBrands({ signal } = {}) {
  const data = await getJson('/products/brands', signal);
  if (!Array.isArray(data) || data.some((brand) => typeof brand !== 'string' || !brand.trim())) throw new ProductApiError(invalidResponse);
  return [...new Set(data.map((brand) => brand.trim()))];
}

async function getProductBySlug(slug, { signal } = {}) {
  if (typeof slug !== 'string' || !slug.trim()) throw new ProductApiError('Mã sản phẩm chưa hợp lệ.');
  const path = `/products/slug/${encodeURIComponent(slug.trim())}`;
  try {
    const data = await getJson(path, signal);
    return data == null ? null : normalizeProduct(data);
  } catch (error) {
    if (error instanceof ProductApiError && error.status === 404) return null;
    throw error;
  }
}

export const ProductService = { search, getCategories, getHome, getBrands, getProductBySlug };
