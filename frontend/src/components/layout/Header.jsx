import { Link } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import SearchForm from './SearchForm.jsx';

function MobileIcon({ type }) {
  return (
    <svg className="mobile-action-icon" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {type === 'account' ? (
        <><circle cx="12" cy="8" r="3.5" /><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2" /></>
      ) : (
        <><path d="m2 3 2.5 1 2.3 12h12l2-9H5" /><circle cx="8" cy="21" r="1" /><circle cx="18" cy="21" r="1" /></>
      )}
    </svg>
  );
}

export default function Header({ cartCount = 0, accountLabel = 'Tài khoản' }) {
  return (
    <header className="site-header">
      <div className="announcement-bar">
        <p>MIỄN PHÍ VẬN CHUYỂN CHO ĐƠN TỪ 500K · HỖ TRỢ 24/7</p>
      </div>
      <div className="store-container header-content">
        <Link className="brand" to={paths.home} aria-label="TECHSTORE — Trang chủ">
          TECH<span>STORE</span>
        </Link>
        <SearchForm />
        <nav className="header-actions" aria-label="Tài khoản và mua sắm">
          <Link className="header-action" to={paths.login} aria-label={accountLabel}>
            <MobileIcon type="account" />
            <span className="action-label">{accountLabel}</span>
          </Link>
          <Link className="header-action wishlist-action" to={paths.wishlist} aria-label="Yêu thích">
            <span className="heart-icon" aria-hidden="true">♡</span>
            <span className="action-label">Yêu thích</span>
          </Link>
          <Link className="header-action cart-action" to={paths.cart} aria-label={`Giỏ hàng (${cartCount})`}>
            <MobileIcon type="cart" />
            <span className="action-label">Giỏ hàng ({cartCount})</span>
            <span className="mobile-cart-count" aria-hidden="true">{cartCount}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
