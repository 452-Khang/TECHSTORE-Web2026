import { categories } from '../config/storefront.js';
import { mockProducts } from './mockProducts.js';
import { discountedProducts, bestSellingProducts, newProducts } from './homeProducts.js';

const products = [...discountedProducts, ...bestSellingProducts, ...newProducts, ...mockProducts];
const categoryImages = Object.fromEntries(mockProducts.map((product) => [product.image, product.categorySlug]));
const brands = ['Lenovo', 'ASUS', 'HP', 'Dell', 'Apple', 'Samsung', 'Sony', 'Logitech', 'JBL', 'Xiaomi', 'OPPO', 'Razer'];

// Cấu hình minh họa theo trang 3 của TechStore_Wireframe.pdf.
const lenovoProfile = {
  brand: 'Lenovo', sku: 'TS-LNV-S5', categorySlug: 'laptop', stock: 18,
  colors: ['Xám', 'Bạc'],
  variants: [
    { label: '16GB / 512GB', price: 15990000, originalPrice: 17490000, ram: '16GB', storage: 'SSD 512GB' },
    { label: '8GB / 256GB', price: 13990000, ram: '8GB', storage: 'SSD 256GB' },
    { label: '32GB / 1TB', price: 21990000, ram: '32GB', storage: 'SSD 1TB' },
  ],
  screen: '14 inch',
};

export function getProductDetail(slug, navigationProduct) {
  const fromNavigation = navigationProduct?.slug === slug
    && typeof navigationProduct.name === 'string' && navigationProduct.name.trim()
    && Number.isFinite(navigationProduct.price) && navigationProduct.price >= 0;
  const knownProduct = products.find((item) => item.slug === slug);
  const product = fromNavigation ? { ...knownProduct, ...navigationProduct } : knownProduct;
  if (!product) return null;
  const profile = slug === 'lenovo-ideapad-slim-5' ? lenovoProfile
    : slug === 'chuot-logitech-mx-master-3s' ? {
      brand: 'Logitech', categorySlug: 'phu-kien', inStock: true, colors: ['Đen'],
      variants: [{ label: 'Không dây', price: 1690000 }],
    } : {};
  const categorySlug = profile.categorySlug || product.categorySlug || categoryImages[product.image]
    || (slug.includes('pc-') ? 'pc' : '');
  return {
    ...product,
    brand: brands.find((brand) => product.name.toLowerCase().includes(brand.toLowerCase())),
    sku: String(product.id),
    categorySlug,
    categoryLabel: categories.find((category) => category.slug === categorySlug)?.label || (categorySlug === 'pc' ? 'PC' : 'Sản phẩm'),
    variants: [{ label: 'Tiêu chuẩn', price: product.price, originalPrice: product.originalPrice }],
    colors: [],
    ...profile,
  };
}

export function getRelatedProducts(slug) {
  const related = [bestSellingProducts[1], newProducts[1], bestSellingProducts[2], discountedProducts[2]];
  return [...related, ...products].filter((product, index, items) => product.slug !== slug
    && items.findIndex((item) => item.slug === product.slug) === index).slice(0, 4);
}
