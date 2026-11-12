import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { categories, categoryPath, paths } from '../../config/storefront.js';

// Thứ tự menu theo bản thiết kế; danh mục nổi bật dùng thứ tự riêng của categories.
const menuCategories = ['laptop', 'dien-thoai', 'phu-kien', 'tai-nghe', 'o-cung']
  .map((slug) => categories.find((category) => category.slug === slug));

export default function CategoryMenu() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const activeCategory = pathname === paths.products ? searchParams.get('danhMuc') : null;
  const items = [
    { label: 'Trang chủ', to: paths.home, active: pathname === paths.home },
    ...menuCategories.map((category) => ({
      label: category.menuLabel ?? category.label,
      to: categoryPath(category.slug),
      active: activeCategory === category.slug,
    })),
    { label: 'Khuyến mãi', to: paths.promotions, active: pathname === paths.promotions },
  ];

  return (
    <nav className="category-nav" aria-label="Danh mục sản phẩm">
      <div className="store-container">
        <button
          className="category-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="category-links"
          onClick={() => setOpen(!open)}
        >
          <span aria-hidden="true">☰</span>
          Danh mục sản phẩm
          <span className="menu-chevron" aria-hidden="true">{open ? '−' : '+'}</span>
        </button>
        <ul id="category-links" className={`category-links${open ? ' is-open' : ''}`}>
          {items.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className={item.active ? 'is-active' : undefined}
                aria-current={item.active ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
