import { Outlet, useLocation } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { useCartCount } from '../../services/useCartCount.js';

/** Dùng trong Route lồng nhau (Outlet) hoặc truyền nội dung qua children. */
export default function StoreLayout({ children, cartCount, accountLabel = 'Tài khoản' }) {
  const pathname = useLocation().pathname;
  const isHome = pathname === paths.home;
  const isProductDetail = pathname.startsWith(paths.products + '/');
  const apiCartCount = useCartCount();
  const combinedCartCount = Number.isFinite(apiCartCount) ? apiCartCount : 0;

  return (
    <div className="store-layout flex min-h-screen flex-col">
      <a className={`
skip-link
  component:absolute component:top-[8px] component:left-[16px] component:z-[100] component:[transform:translateY(-160%)] component:text-[color:var(--color-brand)]
  component:[padding:12px_16px_12px_16px] component:[border-radius:6px] component:[background:white] component:[&:focus]:[transform:translateY(0)]
`} href="#noi-dung-chinh">Chuyển đến nội dung chính</a>
      <Header cartCount={cartCount ?? combinedCartCount} accountLabel={accountLabel} showHotline={isHome || isProductDetail || pathname === paths.cart} />
      <main id="noi-dung-chinh" className="flex-1" tabIndex={-1}>
        {children ?? <Outlet />}
      </main>
      <Footer />
    </div>
  );
}
