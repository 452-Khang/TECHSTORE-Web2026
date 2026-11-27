import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useOutletContext, useNavigate } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import { AuthApiError, logoutAccount } from '../../services/authApi.js';
import { clearAuthSession, useAuthSession } from '../../services/authSession.js';
import StoreIcon from '../StoreIcon.jsx';

const navigation = [
  { label: 'Tổng quan', icon: 'dashboard', to: '/admin#admin-tong-quan' },
  { label: 'Thống kê', icon: 'chart', to: '/admin/thong-ke' },
  { label: 'Đơn hàng', icon: 'orders', to: '/admin#admin-don-hang' },
  { label: 'Sản phẩm', icon: 'products', to: '/admin/san-pham' },
  { label: 'Đánh giá', icon: 'reviews', to: '/admin/danh-gia' },
  { label: 'Phiếu giảm giá', icon: 'ticket', to: '/admin/phieu-giam-gia' },
  { label: 'Người dùng', icon: 'users', to: '/admin/nguoi-dung' },
  { label: 'Danh mục', icon: 'list', to: '/admin/danh-muc' },
  { label: 'Cài đặt', icon: 'settings' },
];

export default function AdminLayout() {
  const { adminName } = useOutletContext();
  const session = useAuthSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const currentPath = pathname.replace(/\/$/, '');
  const activeNavigation = currentPath === '/admin'
    ? 'Đơn hàng' : navigation.find((item) => item.to === currentPath)?.label;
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
    <div className={`
admin-shell
  override:[--color-ink:#172033] override:[--color-muted:#64748b] override:[--color-line:#dbe2ec] override:[--color-surface:#f5f7fb] override:[--color-hero:#eef4ff]
  override:text-[color:var(--color-ink)] override:min-h-[100dvh] override:[background:var(--color-surface)] override:motion-reduce:[&_*]:[scroll-behavior:auto]!
`}>
      <a className={`
skip-link
  component:absolute component:top-[8px] component:left-[16px] component:z-[100] component:[transform:translateY(-160%)] component:text-[color:var(--color-brand)]
  component:[padding:12px_16px_12px_16px] component:[border-radius:6px] component:[background:white] component:[&:focus]:[transform:translateY(0)]
`} href="#noi-dung-chinh">Bỏ qua điều hướng</a>
      <header className={`
admin-header
  override:relative override:z-[5] override:flex override:min-h-[80px] override:items-center override:justify-between override:[border-bottom-width:1px]
  override:[border-bottom-style:solid] override:[border-bottom-color:var(--color-line)] override:[padding:16px_30px_16px_30px] override:[gap:24px]
  override:[background:white] override:max-767:min-h-[72px] override:max-767:[padding:12px_16px_12px_16px] override:max-767:[gap:12px]
`}>
        <Link className={`
brand
  component:inline-block component:w-fit component:text-[length:26px] component:text-[color:#172133] component:[line-height:1.2] component:[font-weight:700]
  component:[--tw-tracking:-.7px] component:tracking-[-.7px] component:[&_span]:text-[color:var(--color-brand)] component:[.site-footer_&]:text-[length:26px]
  component:[.site-footer_&]:text-[color:#f4f5f8] component:[.site-footer_&_span]:text-[color:#f6d94f] component:max-767:text-[length:24px]
  component:[.site-header_&]:shrink-[0] component:[.site-header_&]:text-[length:23px] component:max-767:[.site-header_&]:text-[length:21px]
  override:[.admin-header_&_small]:text-[length:17px] override:[.admin-header_&_small]:text-[color:var(--color-muted)] override:[.admin-header_&_small]:[font-weight:500]
  override:[.admin-header_&_small]:[--tw-tracking:0] override:[.admin-header_&_small]:tracking-[0] override:max-767:[.admin-header_&]:text-[length:21px]
  override:max-767:[.admin-header_&_small]:mt-[3px] override:max-767:[.admin-header_&_small]:block override:max-767:[.admin-header_&_small]:text-[length:11px]
`} to={paths.home} aria-label="TECHSTORE — Trang chủ">TECH<span>STORE</span><small> / ADMIN</small></Link>
        <div className="admin-header-actions override:flex override:min-w-0 override:items-center override:[gap:12px] override:max-767:[gap:10px]">
          <button id="admin-menu-toggle" className={`
admin-menu-toggle
  override:hidden override:max-767:block override:max-767:min-h-[44px] override:max-767:text-[length:12px] override:max-767:[padding:8px]
  override:max-767:[border-radius:7px] override:max-767:[border:1px_solid_var(--color-line)]
`} type="button" aria-expanded={menuOpen} aria-controls="admin-sidebar" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? 'Đóng menu' : 'Menu'}
          </button>
          <details className={`
admin-account
  override:relative override:[&_summary]:flex override:[&_summary]:min-h-[44px] override:[&_summary]:[cursor:pointer] override:[&_summary]:items-center
  override:[&_summary]:[list-style:none] override:[&_summary]:[gap:12px] override:[&_summary::-webkit-details-marker]:hidden
  override:[&_summary_>_span:first-child]:max-w-[220px] override:[&_summary_>_span:first-child]:[overflow:hidden] override:[&_summary_>_span:first-child]:text-ellipsis
  override:[&_summary_>_span:first-child]:whitespace-nowrap override:max-767:[&_summary]:text-[length:12px] override:max-767:[&_summary]:[gap:6px]
  override:max-767:[&_summary_>_span:first-child]:max-w-[90px]
`}>
            <summary><span title={adminName}>{adminName}</span><span aria-hidden="true">▾</span></summary>
            <div className={`
admin-account-menu
  override:absolute override:top-[calc(100%_+_8px)] override:right-0 override:w-[min(290px,_calc(100vw_-_32px))] override:[box-shadow:0_8px_25px_#17203318]
  override:[padding:18px] override:[border-radius:10px] override:[border:1px_solid_var(--color-line)] override:[background:white] override:[&_>_p]:mt-[6px]
  override:[&_>_p]:mb-[12px] override:[&_>_p]:text-[length:13px] override:[&_>_p]:[overflow-wrap:anywhere] override:[&_>_p]:text-[color:var(--color-muted)]
`}>
              <strong>Quản trị viên</strong>
              <p>{session?.user.email}</p>
              <button className={`
logout-button
  component:min-h-[40px] component:shrink-[0] component:text-[length:13px] component:text-[color:#172133] component:[line-height:22px] component:[font-weight:600]
  component:[padding:8px_14px_8px_14px] component:[border-radius:6px] component:[border:1px_solid_#17213333] component:[&:hover]:[background:#ffffff50]
  component:[&:disabled]:[cursor:wait] component:[&:disabled]:opacity-[.7] override:[.admin-shell_&]:text-[color:var(--color-brand)]
  override:[.admin-shell_&]:[border-color:var(--color-line)] override:[.admin-access-page_&]:text-[color:var(--color-brand)]
  override:[.admin-access-page_&]:[border-color:var(--color-line)] override:[.admin-shell_&:hover]:[background:var(--color-hero)]
  override:[.admin-access-page_&:hover]:[background:var(--color-hero)]
`} type="button" disabled={pending} aria-busy={pending} onClick={handleLogout}>
                {pending ? 'Đang đăng xuất…' : 'Đăng xuất'}
              </button>
              {error && <p className={`
header-auth-error
  component:mt-[6px] component:mb-[6px] component:w-full component:[line-height:22px] component:[overflow-wrap:anywhere] component:text-[color:#991b1b]
  component:[padding:10px_12px_10px_12px] component:[border-radius:8px] component:[border:1px_solid_#fecaca] component:[background:#fef2f2]
`} role="alert" tabIndex={-1} ref={errorRef}>{error}</p>}
            </div>
          </details>
        </div>
      </header>
      <div className={`
admin-body
  override:grid override:min-h-[calc(100dvh_-_80px)] override:grid-cols-[240px_minmax(0,_1fr)] override:max-1100:grid-cols-[200px_minmax(0,_1fr)] override:max-767:block
  override:max-767:min-h-[calc(100dvh_-_72px)]
`}>
        <aside id="admin-sidebar" className={('admin-sidebar' + (menuOpen ? ' is-open' : '') || '') + " override:flex override:flex-col override:text-[color:#d1d9e5] override:[padding:32px_14px_24px_14px] override:[background:#111827] override:[&_nav_ul]:grid override:[&_nav_ul]:[gap:14px] override:max-767:hidden override:max-767:[&.is-open]:flex override:max-767:[&.is-open]:[padding:16px] override:max-767:[&_nav_ul]:[gap:4px]"}>
          <nav aria-label="Quản trị">
            <ul>
              {navigation.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    <Link className={('admin-nav-item' + (item.label === activeNavigation ? ' is-active' : '') || '') + " override:flex override:min-h-[50px] override:w-full override:items-center override:text-left override:text-[length:15px] override:[padding:12px_18px_12px_18px] override:[border-radius:8px] override:[gap:24px] override:[&.is-active]:[font-weight:600] override:[&.is-active]:text-[color:white] override:[&.is-active]:[background:#334155] override:[&[href]:hover]:text-[color:white] override:[&[href]:hover]:[background:#263448] override:[&:disabled]:[cursor:not-allowed] override:[&:disabled]:opacity-[.6] override:max-1100:pl-[14px] override:max-1100:pr-[14px] override:max-1100:[gap:16px]"}
                      to={item.to}
                      aria-current={item.label === activeNavigation ? 'page' : undefined}
                      onClick={() => setMenuOpen(false)}>
                      <StoreIcon name={item.icon} size={18} className="admin-nav-symbol override:w-[18px] override:shrink-[0] override:text-center override:text-[length:19px]" />{item.label}
                    </Link>
                  ) : (
                    <button className={`
admin-nav-item
  override:flex override:min-h-[50px] override:w-full override:items-center override:text-left override:text-[length:15px] override:[padding:12px_18px_12px_18px]
  override:[border-radius:8px] override:[gap:24px] override:[&.is-active]:[font-weight:600] override:[&.is-active]:text-[color:white]
  override:[&.is-active]:[background:#334155] override:[&[href]:hover]:text-[color:white] override:[&[href]:hover]:[background:#263448]
  override:[&:disabled]:[cursor:not-allowed] override:[&:disabled]:opacity-[.6] override:max-1100:pl-[14px] override:max-1100:pr-[14px] override:max-1100:[gap:16px]
`} type="button" disabled title="Chưa khả dụng">
                      <StoreIcon name={item.icon} size={18} className="admin-nav-symbol override:w-[18px] override:shrink-[0] override:text-center override:text-[length:19px]" />{item.label}
                      <span className="sr-only"> — Chưa khả dụng</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <Link className={`
admin-back-link
  override:mt-auto override:w-fit override:text-[length:13px] override:[padding:36px_16px_12px_16px] override:[&:hover]:text-[color:white]
  override:[&:hover]:[text-decoration-line:underline] override:[&:hover]:[text-decoration-style:solid] override:[&:hover]:[text-decoration-color:currentColor]
  override:[&:hover]:[text-decoration-thickness:auto] override:max-767:[padding:20px_18px_8px_18px]
`} to={paths.home}>← Quay về cửa hàng</Link>
        </aside>
        <main id="noi-dung-chinh" className="admin-main override:min-w-0 override:[padding:36px_40px_56px_40px] override:max-1100:pl-[24px] override:max-1100:pr-[24px] override:max-767:[padding:24px_16px_40px_16px]" tabIndex={-1}><Outlet /></main>
      </div>
    </div>
  );
}
