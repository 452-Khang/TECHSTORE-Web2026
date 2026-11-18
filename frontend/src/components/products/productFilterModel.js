export const emptyProductFilter = { brands: [], minPrice: '', maxPrice: '' };

export function priceSliderMaximum(value) {
  const prices = [value.minPrice, value.maxPrice].map(Number).filter(Number.isFinite);
  return Math.min(9999999999, Math.max(50000000, Math.ceil(Math.max(0, ...prices) / 10000000) * 10000000));
}

export const pricePresets = [
  { label: 'Dưới 5 triệu', minPrice: '', maxPrice: '4999999' },
  { label: '5 – 10 triệu', minPrice: '5000000', maxPrice: '10000000' },
  { label: '10 – 20 triệu', minPrice: '10000000', maxPrice: '20000000' },
  { label: 'Trên 20 triệu', minPrice: '20000001', maxPrice: '' },
];

export function normalizeProductFilter(value = {}) {
  return {
    brands: [...new Set((value.brands ?? []).map((brand) => brand.trim()).filter(Boolean))],
    minPrice: String(value.minPrice ?? '').trim(),
    maxPrice: String(value.maxPrice ?? '').trim(),
  };
}

export function productFilterCount(value) {
  const filter = normalizeProductFilter(value);
  return filter.brands.length + Number(filter.minPrice !== '' || filter.maxPrice !== '');
}

/** Dùng cho demo; trang thật gửi điều kiện tới server trước khi phân trang. */
export function matchesProductFilter(product, value) {
  const filter = normalizeProductFilter(value);
  return (!filter.brands.length || filter.brands.includes(product.brand))
    && (filter.minPrice === '' || product.price >= Number(filter.minPrice))
    && (filter.maxPrice === '' || product.price <= Number(filter.maxPrice));
}
