import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useOutletContext, useNavigate } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import { AuthApiError, logoutAccount } from '../../services/authApi.js';
import { clearAuthSession, useAuthSession } from '../../services/authSession.js';
import StoreIcon from '../StoreIcon.jsx';

const navigation = [
  { label: 'Tổng quan', icon: 'dashboard', to: '/admin#admin-tong-quan' },
  { label: 'Đơn hàng', icon: 'orders', to: '/admin#admin-don-hang' },
  { label: 'Sản phẩm', icon: 'products', to: '/admin/san-pham' },
  { label: 'Khách hàng', icon: 'users', to: '/admin/nguoi-dung' },
  { label: 'Danh mục', icon: 'list', to: '/admin/danh-muc' },
  { label: 'Cài đặt', icon: 'settings' },
];

export default function AdminLayout() {
  const { adminName } = useOutletContext();
  const session = useAuthSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const requestRef = useRef(null);
  const errorRef = useRef(null);

  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        document.getElementById('admin-menu-toggle')?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  async function handleLogout() {
    if (!session || requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setPending(true);
    setError(null);
    try {
      await logoutAccount(session.token, controller.signal);
      if (!controller.signal.aborted && clearAuthSession(session.token)) {
        navigate(paths.login, { replace: true });
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof AuthApiError ? cause.message : 'Chưa thể đăng xuất. Vui lòng thử lại.');
      }
    } finally {
      if (!controller.signal.aborted) setPending(false);
      requestRef.current = null;
    }
  }

  return (
    <div className="admin-shell">
      <a className="skip-link" href="#noi-dung-chinh">Bỏ qua điều hướng</a>
      <header className="admin-header">
        <Link className="brand" to={paths.home} aria-label="TECHSTORE — Trang chủ">TECH<span>STORE</span><small> / ADMIN</small></Link>
        <div className="admin-header-actions">
          <button id="admin-menu-toggle" className="admin-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="admin-sidebar" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? 'Đóng menu' : 'Menu'}
          </button>
          <details className="admin-account">
            <summary><span title={adminName}>{adminName}</span><span aria-hidden="true">▾</span></summary>
            <div className="admin-account-menu">
              <strong>Quản trị viên</strong>
              <p>{session?.user.email}</p>
              <button className="logout-button" type="button" disabled={pending} aria-busy={pending} onClick={handleLogout}>
                {pending ? 'Đang đăng xuất…' : 'Đăng xuất'}
              </button>
              {error && <p className="header-auth-error" role="alert" tabIndex={-1} ref={errorRef}>{error}</p>}
            </div>
          </details>
        </div>
      </header>
      <div className="admin-body">
        <aside id="admin-sidebar" className={'admin-sidebar' + (menuOpen ? ' is-open' : '')}>
          <nav aria-label="Quản trị">
            <ul>
              {navigation.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    (() => {
                      const active = item.label === 'Tổng quan' || item.label === 'Đơn hàng'
                        ? pathname === '/admin'
                        : item.to === '/admin/danh-muc' ? pathname === '/admin/danh-muc'
                        : item.to === '/admin/san-pham' ? pathname === '/admin/san-pham'
                        : item.to === '/admin/nguoi-dung' ? pathname === '/admin/nguoi-dung'
                        : false;
                      return <Link className={'admin-nav-item' + (active ? ' is-active' : '')}
                        to={item.to}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setMenuOpen(false)}>
                        <StoreIcon name={item.icon} size={18} className="admin-nav-symbol" />{item.label}
                      </Link>;
                    })()
                  ) : (
                    <button className="admin-nav-item" type="button" disabled title="Chưa khả dụng">
                      <StoreIcon name={item.icon} size={18} className="admin-nav-symbol" />{item.label}
                      <span className="sr-only"> — Chưa khả dụng</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <Link className="admin-back-link" to={paths.home}>← Quay về cửa hàng</Link>
        </aside>
        <main id="noi-dung-chinh" className="admin-main" tabIndex={-1}><Outlet /></main>
      </div>
    </div>
  );
}
