import { ProductService } from './ProductService.js';

export const loadHomePage = (options = {}) => ProductService.getHome(options);

export async function loadNewestHomeProducts({ signal } = {}) {
  const result = await ProductService.search('', '', '', '', 'newest', 1, { signal });
  return result.items;
}

// Lấy trang đầu của từng danh mục để trang chủ không bỏ sót các nhóm ít sản phẩm.
// Danh sách đầy đủ và phân trang tiếp tục do trang /san-pham xử lý.
export async function loadHomeCatalog({ signal } = {}) {
  const categories = await ProductService.getCategories({ signal });
  const groups = await Promise.all(categories.map(async (category) => {
    const result = await ProductService.search('', category.id, '', '', 'newest', 1, { signal });
    return {
      ...category,
      slug: category.slug || category.id,
      products: result.items.map((product) => ({
        ...product,
        categoryId: category.id,
        categorySlug: category.slug || category.id,
        categoryLabel: category.name,
      })),
      totalCount: result.totalCount,
    };
  }));
  return groups;
}
