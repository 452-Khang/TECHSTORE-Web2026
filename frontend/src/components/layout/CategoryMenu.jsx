import { Link, useLocation } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import CategoryDropdown from './CategoryDropdown.jsx';
import StoreIcon from '../StoreIcon.jsx';

const links = [
  { label: 'Trang chủ', to: paths.home },
  { label: 'Sản phẩm', to: paths.products },
  { label: 'Khuyến mãi', to: paths.promotions },
  { label: 'Liên hệ', to: '/lien-he' },
  { label: 'Chính sách', to: '/chinh-sach-giao-hang' },
];

export default function CategoryMenu({ showHotline = false }) {
  const { pathname } = useLocation();

  return (
    <nav className="category-nav" aria-label="Điều hướng cửa hàng">
      <div className="store-container category-nav-content">
        <CategoryDropdown />
        <ul className="store-nav-links">
          {links.map((item) => <li key={item.to}><Link to={item.to} aria-current={pathname === item.to ? 'page' : undefined}>{item.label}</Link></li>)}
        </ul>
        {showHotline && <p className="nav-hotline"><StoreIcon name="phone" size={14} />Hotline: 1900 XXXX</p>}
      </div>
    </nav>
  );
}
