import { Outlet, useLocation } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import Header from './Header.jsx';
import CategoryMenu from './CategoryMenu.jsx';
import Footer from './Footer.jsx';
import { useCartCount } from '../../services/useCartCount.js';
import { usePreviewCart } from '../../services/previewCart.js';

/** Dùng trong Route lồng nhau (Outlet) hoặc truyền nội dung qua children. */
export default function StoreLayout({ children, cartCount, accountLabel = 'Tài khoản' }) {
  const pathname = useLocation().pathname;
  const isHome = pathname === paths.home;
  const isProductDetail = pathname.startsWith(paths.products + '/');
  const apiCartCount = useCartCount();
  const cart = usePreviewCart();
  const combinedCartCount = (Number.isFinite(apiCartCount) ? apiCartCount : 0) + cart.count;

  return (
    <div className="store-layout flex min-h-screen flex-col">
      <a className="skip-link" href="#noi-dung-chinh">Chuyển đến nội dung chính</a>
      <Header cartCount={cartCount ?? combinedCartCount} accountLabel={accountLabel} />
      <CategoryMenu showHotline={isHome || isProductDetail || pathname === paths.cart} />
      <main id="noi-dung-chinh" className="flex-1" tabIndex={-1}>
        {children ?? <Outlet />}
      </main>
      <Footer />
    </div>
  );
}
