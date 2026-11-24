import { ProductService } from './ProductService.js';

// API thương hiệu hiện trả toàn cửa hàng. Đọc đủ các trang của danh mục
// để không bỏ sót thương hiệu nằm ngoài 12 sản phẩm đầu tiên.
export async function loadCategoryBrands(categoryId, { signal } = {}) {
  const brands = new Map();
  let page = 1;
  let result;
  do {
    signal?.throwIfAborted();
    result = await ProductService.search('', categoryId, '', '', 'newest', page, { signal });
    for (const product of result.items) {
      const brand = product.brand?.trim();
      if (brand && !brands.has(brand.toLocaleLowerCase('vi'))) {
        brands.set(brand.toLocaleLowerCase('vi'), brand);
      }
    }
    page += 1;
  } while ((page - 1) * result.pageSize < result.totalCount);
  return [...brands.values()].sort((a, b) => a.localeCompare(b, 'vi'));
}
