import { Outlet, useLocation } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import Header from './Header.jsx';
import CategoryMenu from './CategoryMenu.jsx';
import Footer from './Footer.jsx';
import { useCartCount } from '../../services/useCartCount.js';

/** Dùng trong Route lồng nhau (Outlet) hoặc truyền nội dung qua children. */
export default function StoreLayout({ children, cartCount, accountLabel = 'Tài khoản' }) {
  const isHome = useLocation().pathname === paths.home;
  const cartCountValue = useCartCount();
  return (
    <div className="store-layout flex min-h-screen flex-col">
      <a className="skip-link" href="#noi-dung-chinh">Chuyển đến nội dung chính</a>
      <Header cartCount={cartCount} accountLabel={accountLabel} />
      <CategoryMenu showHotline={isHome} />
      <main id="noi-dung-chinh" className="flex-1" tabIndex={-1}>
        {children ?? <Outlet />}
      </main>
      <Footer variant={isHome ? 'full' : 'compact'} />
    </div>
  );
}
