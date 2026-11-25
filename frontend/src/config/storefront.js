export const paths = {
  home: '/',
  products: '/san-pham',
  login: '/dang-nhap',
  register: '/dang-ky',
  admin: '/admin',
  cart: '/gio-hang',
  checkout: '/dat-hang',
  profile: '/ho-so',
  myOrders: '/don-hang-cua-toi',
  wishlist: '/yeu-thich',
  promotions: '/khuyen-mai',
};

// Slug danh mục và đường dẫn được khai báo tại đây để cả nhóm dùng chung.
export const categories = [
  { slug: 'laptop', label: 'Laptop', symbol: '▱' },
  { slug: 'dien-thoai', label: 'Điện thoại', symbol: '▯' },
  { slug: 'tai-nghe', label: 'Tai nghe', symbol: '◉' },
  { slug: 'phu-kien', label: 'Phụ kiện', symbol: '⌘' },
  { slug: 'o-cung', label: 'Lưu trữ', menuLabel: 'Ổ cứng', symbol: '▰' },
];

export function categoryPath(slug, filters = {}) {
  const params = new URLSearchParams({ danhMuc: slug });
  for (const name of ['keyword', 'minPrice', 'maxPrice']) {
    if (filters[name] !== undefined && filters[name] !== null && filters[name] !== '') {
      params.set(name, String(filters[name]));
    }
  }
  return `${paths.products}?${params}`;
}

export const footerLinks = [
  { label: 'Liên hệ', to: '/lien-he' },
  { label: 'Chính sách giao hàng', to: '/chinh-sach-giao-hang' },
  { label: 'Đổi trả', to: '/doi-tra' },
  { label: 'Hỗ trợ khách hàng', to: '/ho-tro' },
];
