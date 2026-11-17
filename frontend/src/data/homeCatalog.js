import { categories, categoryPath, paths } from '../config/storefront.js';
import { mockProducts } from './mockProducts.js';
import { newProducts } from './homeProducts.js';

export const homeCatalogCategories = [
  ...categories,
  { slug: 'pc', label: 'PC' },
  { slug: 'khac', label: 'Khác' },
];

export const homeCatalogProducts = [
  ...mockProducts,
  ...newProducts.filter((product) => product.slug === 'pc-gaming-rtx-4060')
    .map((product) => ({ ...product, categorySlug: 'pc' })),
  ...newProducts.filter((product) => product.slug === 'apple-watch-se')
    .map((product) => ({ ...product, categorySlug: 'khac' })),
];

export function homeCategoryPath(slug) {
  return `${paths.home}?${new URLSearchParams({ danhMuc: slug })}`;
}

export function catalogPathForHomeCategory(slug) {
  if (slug === 'pc') return `${paths.products}?${new URLSearchParams({ keyword: 'PC' })}`;
  if (slug === 'khac') return paths.products;
  return categoryPath(slug);
}
