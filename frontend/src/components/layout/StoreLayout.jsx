import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import CategoryMenu from './CategoryMenu.jsx';
import Footer from './Footer.jsx';

/** Dùng trong Route lồng nhau (Outlet) hoặc truyền nội dung qua children. */
export default function StoreLayout({ children, cartCount = 0, accountLabel = 'Tài khoản' }) {
  return (
    <div className="store-layout flex min-h-screen flex-col">
      <a className="skip-link" href="#noi-dung-chinh">Chuyển đến nội dung chính</a>
      <Header cartCount={cartCount} accountLabel={accountLabel} />
      <CategoryMenu />
      <main id="noi-dung-chinh" className="flex-1" tabIndex={-1}>
        {children ?? <Outlet />}
      </main>
      <Footer />
    </div>
  );
}
