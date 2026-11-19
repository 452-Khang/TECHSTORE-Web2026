export const productPageSize = 12;
export const maximumCatalogPage = 2147483647;
export const maximumFilterPrice = 9999999999;
export const productSortOptions = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price-asc', label: 'Giá tăng dần' },
  { value: 'price-desc', label: 'Giá giảm dần' },
  { value: 'name-asc', label: 'Tên A–Z' },
  { value: 'discount-desc', label: 'Giảm giá nhiều nhất' },
  { value: 'best-selling', label: 'Bán chạy' },
];

export function validatePriceRange(minPrice, maxPrice) {
  for (const value of [minPrice, maxPrice]) {
    if (value !== '' && (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)))) {
      return 'Giá phải là số nguyên không âm, tính bằng đồng.';
    }
    if (value !== '' && Number(value) > maximumFilterPrice) {
      return 'Giá lọc không được vượt quá 9.999.999.999 ₫.';
    }
  }
  if (minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice)) {
    return 'Giá thấp nhất không được lớn hơn giá cao nhất.';
  }
  return '';
}

// Dùng chung cho URL và API để không gửi điều kiện vượt giới hạn backend.
export function validateCatalogQuery({ keyword = '', categoryId = '', brands = [], minPrice = '', maxPrice = '', sort = 'newest', page = 1 }) {
  if (typeof keyword !== 'string' || keyword.trim().length > 120) {
    return 'Từ khóa tìm kiếm phải là văn bản và không quá 120 ký tự.';
  }
  if (categoryId !== '' && categoryId != null) {
    const id = String(categoryId);
    if (!/^\d{1,19}$/.test(id) || BigInt(id) < 1n || BigInt(id) > 9223372036854775807n
      || (typeof categoryId === 'number' && !Number.isSafeInteger(categoryId))) {
      return 'Danh mục chưa hợp lệ. Hãy chọn lại danh mục hoặc xóa bộ lọc.';
    }
  }
  if (!Array.isArray(brands) || brands.length > 50 || brands.some((brand) => typeof brand !== 'string' || !brand.trim() || brand.length > 100)) {
    return 'Chọn tối đa 50 thương hiệu, mỗi tên không quá 100 ký tự.';
  }
  const priceError = validatePriceRange(String(minPrice ?? ''), String(maxPrice ?? ''));
  if (priceError) return priceError;
  if (!Number.isSafeInteger(page) || page < 1 || page > maximumCatalogPage) return 'Số trang chưa hợp lệ.';
  if (!productSortOptions.some(({ value }) => value === sort)) return 'Cách sắp xếp chưa hợp lệ.';
  return '';
}

export function readCatalogQuery(params) {
  const requestedPage = Number(params.get('page'));
  return {
    // Tiếp nhận liên kết q/danhMuc từ trang chủ và menu hiện có.
    keyword: (params.get('keyword') ?? params.get('q') ?? '').trim(),
    categoryId: (params.get('categoryId') ?? '').trim(),
    categorySlug: (params.get('danhMuc') ?? '').trim(),
    brands: [...new Set(params.getAll('brands').map((brand) => brand.trim()).filter(Boolean))],
    minPrice: (params.get('minPrice') ?? '').trim(),
    maxPrice: (params.get('maxPrice') ?? '').trim(),
    sort: productSortOptions.some(({ value }) => value === params.get('sort')) ? params.get('sort') : 'newest',
    page: Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= maximumCatalogPage ? requestedPage : 1,
  };
}

export function catalogSearchParams(query, changes = {}) {
  const values = { ...query, ...changes };
  const params = new URLSearchParams();
  for (const name of ['keyword', 'categoryId', 'minPrice', 'maxPrice']) {
    if (values[name] !== '' && values[name] != null) params.set(name, String(values[name]));
  }
  if (!values.categoryId && values.categorySlug) params.set('danhMuc', values.categorySlug);
  for (const brand of [...new Set(values.brands ?? [])]) params.append('brands', brand);
  if (values.sort && values.sort !== 'newest') params.set('sort', values.sort);
  if (values.page > 1) params.set('page', String(values.page));
  return params;
}
