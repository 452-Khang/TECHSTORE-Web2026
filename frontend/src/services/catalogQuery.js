export const productPageSize = 12;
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
  }
  if (minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice)) {
    return 'Giá thấp nhất không được lớn hơn giá cao nhất.';
  }
  return '';
}

export function readCatalogQuery(params) {
  const requestedPage = Number(params.get('page'));
  return {
    // Tiếp nhận liên kết q/danhMuc từ trang chủ và menu hiện có.
    keyword: (params.get('keyword') ?? params.get('q') ?? '').trim(),
    categoryId: (params.get('categoryId') ?? '').trim(),
    categorySlug: (params.get('danhMuc') ?? '').trim(),
    minPrice: (params.get('minPrice') ?? '').trim(),
    maxPrice: (params.get('maxPrice') ?? '').trim(),
    sort: productSortOptions.some(({ value }) => value === params.get('sort')) ? params.get('sort') : 'newest',
    page: Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
  };
}

export function catalogSearchParams(query, changes = {}) {
  const values = { ...query, ...changes };
  const params = new URLSearchParams();
  for (const name of ['keyword', 'categoryId', 'minPrice', 'maxPrice']) {
    if (values[name] !== '' && values[name] != null) params.set(name, String(values[name]));
  }
  if (!values.categoryId && values.categorySlug) params.set('danhMuc', values.categorySlug);
  if (values.sort && values.sort !== 'newest') params.set('sort', values.sort);
  if (values.page > 1) params.set('page', String(values.page));
  return params;
}
