import { paths } from '../config/storefront.js';

const categoryIcons = {
  laptop: 'laptop', 'dien-thoai': 'dien-thoai', pc: 'desktop',
  'tai-nghe': 'tai-nghe', 'phu-kien': 'phu-kien', 'luu-tru': 'o-cung', 'o-cung': 'o-cung',
  chuot: 'chuot', 'ban-phim': 'ban-phim', 'sac-du-phong': 'sac-du-phong',
};

export function homeCategoryRole(category) {
  const nameSlug = category.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd').toLowerCase().trim().replace(/\s+/g, '-');
  const slug = typeof category.slug === 'string' ? category.slug.trim() : '';
  return !slug || slug === String(category.id) ? nameSlug : slug;
}

export function isMainHomeCategory(category) {
  return ['laptop', 'dien-thoai'].includes(homeCategoryRole(category));
}

export function homeCategoryIcon(category) {
  return categoryIcons[homeCategoryRole(category)] || 'products';
}

export function homeCategoryPath(slug) {
  return `${paths.home}?${new URLSearchParams({ danhMuc: slug })}`;
}

export function catalogPathForHomeCategory(category) {
  return `${paths.products}?${new URLSearchParams({ categoryId: category.id })}`;
}
