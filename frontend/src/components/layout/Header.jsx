import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import { AuthApiError, logoutAccount } from '../../services/authApi.js';
import { clearAuthSession, useAuthSession } from '../../services/authSession.js';
import SearchForm from './SearchForm.jsx';
import StoreIcon from '../StoreIcon.jsx';
import CategoryMenu from './CategoryMenu.jsx';


export default function Header({ cartCount = 0, accountLabel = 'Tài khoản', showHotline = false }) {
  const session = useAuthSession();
  const navigate = useNavigate();
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutError, setLogoutError] = useState(null);
  const requestRef = useRef(null);
  const errorRef = useRef(null);
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const searchRef = useRef(null);
  const accountRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartBouncing, setCartBouncing] = useState(false);
  const previousCartCount = useRef(cartCount);
  const { pathname, search } = useLocation();

  useEffect(() => {
    function updateScrolled() { setScrolled(window.scrollY > 8); }
    updateScrolled();
    window.addEventListener('scroll', updateScrolled, { passive: true });
    return () => window.removeEventListener('scroll', updateScrolled);
  }, []);

  useEffect(() => {
    // Only bounce when the cart count increases; CSS handles the animation.
    setCartBouncing(cartCount > previousCartCount.current);
    previousCartCount.current = cartCount;
    const timer = window.setTimeout(() => setCartBouncing(false), 650);
    return () => window.clearTimeout(timer);
  }, [cartCount]);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    if (accountRef.current) accountRef.current.open = false;
  }, [pathname, search]);

  useEffect(() => {
    if (searchOpen) headerRef.current?.querySelector('input[type="search"]')?.focus();
  }, [searchOpen]);

  useEffect(() => {
    // Keep the category panel inside the viewport even when mobile links wrap.
    const header = headerRef.current;
    const navigation = header.querySelector('.category-nav');
    const observer = new ResizeObserver(() => {
      const bottom = Math.max(header.getBoundingClientRect().bottom, navigation.getBoundingClientRect().bottom);
      header.style.setProperty('--header-menu-bottom', `${bottom}px`);
    });
    observer.observe(header);
    observer.observe(navigation);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function closeOutside(event) {
      if (headerRef.current?.contains(event.target)) return;
      setMenuOpen(false);
      setSearchOpen(false);
      if (accountRef.current) accountRef.current.open = false;
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    if (logoutError) errorRef.current?.focus();
  }, [logoutError]);

  async function handleLogout() {
    if (!session || requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setLogoutPending(true);
    setLogoutError(null);
    try {
      await logoutAccount(session.token, controller.signal);
      if (!controller.signal.aborted && clearAuthSession(session.token)) {
        navigate(paths.home, { replace: true });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setLogoutError({
          token: session.token,
          message: error instanceof AuthApiError ? error.message : 'Chưa thể đăng xuất. Vui lòng thử lại.',
        });
      }
    } finally {
      if (!controller.signal.aborted) setLogoutPending(false);
      requestRef.current = null;
    }
  }

  return (
    <header className={(`site-header${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' is-menu-open' : ''}${searchOpen ? ' is-search-open' : ''}` || '') + " component:sticky component:top-0 component:z-[40] component:[--header-accent:#ffd43b] component:[--header-link-hover:#2563eb] component:[--header-cart:#ff4d4f] component:[--header-field:#f3f4f6] component:[--header-motion:.3s_ease] component:[border-bottom-width:1px] component:[border-bottom-style:solid] component:[border-bottom-color:#17213310] component:[transition:box-shadow_var(--header-motion)] component:[background:#f6d94f] component:[&.is-scrolled]:[box-shadow:0_2px_6px_#1721330a,_0_6px_18px_#17213312] component:motion-reduce:[&_*]:[animation-name:none]! component:motion-reduce:[&_*]:[animation-duration:0s]! component:motion-reduce:[&_*]:[animation-timing-function:ease]! component:motion-reduce:[&_*]:[animation-delay:0s]! component:motion-reduce:[&_*]:[animation-iteration-count:1]! component:motion-reduce:[&_*]:[animation-direction:normal]! component:motion-reduce:[&_*]:[animation-fill-mode:none]! component:motion-reduce:[&_*]:[animation-play-state:running]! component:motion-reduce:[&_*]:[transition:none]! component:motion-reduce:[&_*::after]:[animation-name:none]! component:motion-reduce:[&_*::after]:[animation-duration:0s]! component:motion-reduce:[&_*::after]:[animation-timing-function:ease]! component:motion-reduce:[&_*::after]:[animation-delay:0s]! component:motion-reduce:[&_*::after]:[animation-iteration-count:1]! component:motion-reduce:[&_*::after]:[animation-direction:normal]! component:motion-reduce:[&_*::after]:[animation-fill-mode:none]! component:motion-reduce:[&_*::after]:[animation-play-state:running]! component:motion-reduce:[&_*::after]:[transition:none]!"} ref={headerRef}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        if (searchOpen) searchRef.current?.focus();
        else if (menuOpen) menuRef.current?.focus();
        setSearchOpen(false);
        setMenuOpen(false);
        if (accountRef.current?.open) {
          accountRef.current.open = false;
          accountRef.current.querySelector('summary')?.focus();
        }
      }}>
      <div className={(`store-container header-content${session ? ' is-authenticated' : ''}` || '') + " component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:grid component:min-h-[74px] component:grid-cols-[218px_minmax(200px,_495px)_1fr] component:items-center component:[gap:24px] component:[&.is-authenticated]:gap-y-[0] component:[&.is-authenticated]:pt-[12px] component:max-1199:w-[calc(100%_-_64px)] component:max-1199:grid-cols-[188px_minmax(180px,_1fr)_auto] component:max-1199:[gap:24px] component:max-1023:grid-cols-[auto_minmax(160px,_1fr)_auto] component:max-1023:[gap:24px] component:max-767:w-[calc(100%_-_32px)] component:max-767:min-h-[122px] component:max-767:grid-cols-[1fr_auto] component:max-767:pt-[14px] component:max-767:pb-[14px] component:max-767:[gap:12px] component:max-767:[&.is-authenticated]:gap-y-[12px] component:max-767:[&.is-authenticated]:pb-0 component:[.site-header_&]:flex component:[.site-header_&]:min-h-[64px] component:[.site-header_&]:items-center component:[.site-header_&]:justify-between component:[.site-header_&]:pt-0 component:[.site-header_&]:pb-0 component:[.site-header_&]:[gap:20px] component:[.site-header_&.is-authenticated]:flex component:[.site-header_&.is-authenticated]:min-h-[64px] component:[.site-header_&.is-authenticated]:items-center component:[.site-header_&.is-authenticated]:justify-between component:[.site-header_&.is-authenticated]:pt-0 component:[.site-header_&.is-authenticated]:pb-0 component:[.site-header_&.is-authenticated]:[gap:20px] component:max-1279:[.site-header_&]:[gap:14px] component:max-1279:[.site-header_&.is-authenticated]:[gap:14px] component:max-1023:[.site-header_&]:min-h-[60px] component:max-1023:[.site-header_&.is-authenticated]:min-h-[60px] component:max-767:[.site-header_&]:min-h-[56px] component:max-767:[.site-header_&]:[gap:8px] component:max-767:[.site-header_&.is-authenticated]:min-h-[56px] component:max-767:[.site-header_&.is-authenticated]:[gap:8px]"}>
        <Link className={`
brand
  component:inline-block component:w-fit component:text-[length:26px] component:text-[color:#172133] component:[line-height:1.2] component:[font-weight:700]
  component:[--tw-tracking:-.7px] component:tracking-[-.7px] component:[&_span]:text-[color:var(--color-brand)] component:[.site-footer_&]:text-[length:26px]
  component:[.site-footer_&]:text-[color:#f4f5f8] component:[.site-footer_&_span]:text-[color:#f6d94f] component:max-767:text-[length:24px]
  component:[.site-header_&]:shrink-[0] component:[.site-header_&]:text-[length:23px] component:max-767:[.site-header_&]:text-[length:21px]
  override:[.admin-header_&_small]:text-[length:17px] override:[.admin-header_&_small]:text-[color:var(--color-muted)] override:[.admin-header_&_small]:[font-weight:500]
  override:[.admin-header_&_small]:[--tw-tracking:0] override:[.admin-header_&_small]:tracking-[0] override:max-767:[.admin-header_&]:text-[length:21px]
  override:max-767:[.admin-header_&_small]:mt-[3px] override:max-767:[.admin-header_&_small]:block override:max-767:[.admin-header_&_small]:text-[length:11px]
`} to={paths.home} aria-label="TECHSTORE — Trang chủ">
          TECH<span>STORE</span>
        </Link>
        <CategoryMenu showHotline={showHotline} />
        <div className={`
header-tools
  component:[.site-header_&]:flex component:[.site-header_&]:items-center component:[.site-header_&]:[gap:18px] component:max-1279:[.site-header_&]:[gap:12px]
  component:max-767:[.site-header_&]:[gap:3px]
`}>
        <button type="button" className={`
header-icon mobile-search-toggle
  component:[.site-header_&]:hidden component:[.site-header_&]:min-h-[44px] component:[.site-header_&]:w-[36px] component:[.site-header_&]:place-items-center
  component:[.site-header_&]:text-[color:#172133] component:max-767:[.site-header_&]:w-[34px] component:max-767:[.site-header_&]:grid
`} ref={searchRef} aria-label="Mở tìm kiếm"
          aria-expanded={searchOpen} aria-controls="header-search" onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false); }}>
          <StoreIcon name="search" size={22} />
        </button>
        <div id="header-search" className={`
header-search
  component:[.site-header_&]:w-[clamp(170px,_17vw,_230px)] component:max-767:[.site-header_&]:absolute component:max-767:[.site-header_&]:top-[calc(100%_+_10px)]
  component:max-767:[.site-header_&]:hidden component:max-767:[.site-header_&]:right-[16px] component:max-767:[.site-header_&]:left-[16px]
  component:max-767:[.site-header_&]:w-auto component:max-767:[.site-header_&]:[box-shadow:0_8px_20px_#17213315] component:max-767:[.site-header_&]:[padding:8px]
  component:max-767:[.site-header_&]:[border-radius:100px] component:max-767:[.site-header_&]:[border:1px_solid_#e5e7eb]
  component:max-767:[.site-header_&]:[background:white] component:max-767:[.site-header.is-search-open_&]:block
`}><SearchForm /></div>
        <nav className={`
header-actions
  component:flex component:items-center component:justify-end component:[gap:56px] component:max-1199:[gap:28px] component:max-1023:[gap:18px]
  component:max-767:[grid-column:2] component:max-767:[grid-row:1] component:max-767:[gap:14px] component:[.site-header_&]:[gap:14px]
  component:max-767:[.site-header_&]:[gap:3px]
`} aria-label="Tài khoản và mua sắm">
          {!session && (
            <Link className={`
header-action
  component:flex component:min-h-[44px] component:items-center component:[font-weight:600] component:whitespace-nowrap component:text-[color:#172133] component:[gap:12px]
  component:[&:hover]:text-[color:#1747b2] component:max-1023:w-[36px] component:max-1023:justify-center component:max-767:w-[40px] component:[.site-header_&]:flex
  component:[.site-header_&]:min-h-[44px] component:[.site-header_&]:w-[44px] component:[.site-header_&]:items-center component:[.site-header_&]:justify-center
  component:[.site-header_&]:text-[color:#111827]
  component:[.site-header_&]:[transition:color_var(--header-motion),_background_var(--header-motion),_box-shadow_var(--header-motion),_transform_var(--header-motion)]
  component:[.site-header_&]:[border-radius:12px] component:[.site-header_&]:[border:1px_solid_#17213312] component:[.site-header_&]:[background:#ffffff50]
  component:[.site-header_&:hover]:[transform:translateY(-2px)] component:[.site-header_&:hover]:text-[color:var(--header-link-hover)]
  component:[.site-header_&:hover]:[box-shadow:0_4px_12px_#17213310] component:[.site-header_&:hover]:[background:#ffffffa0] component:max-767:[.site-header_&]:min-h-[42px]
  component:max-767:[.site-header_&]:w-[38px]
`} to={paths.login} aria-label={accountLabel} title={accountLabel === 'Tài khoản' ? 'Đăng nhập' : accountLabel}>
              <StoreIcon name="user" size={26} />
            </Link>
          )}
          {session && <details className={`
header-account
  component:[.site-header_&]:relative component:[.site-header_&_summary]:[cursor:pointer] component:[.site-header_&_summary]:[list-style:none]
  component:[.site-header_&_summary::-webkit-details-marker]:hidden
`} ref={accountRef}>
            <summary className={`
header-action
  component:flex component:min-h-[44px] component:items-center component:[font-weight:600] component:whitespace-nowrap component:text-[color:#172133] component:[gap:12px]
  component:[&:hover]:text-[color:#1747b2] component:max-1023:w-[36px] component:max-1023:justify-center component:max-767:w-[40px] component:[.site-header_&]:flex
  component:[.site-header_&]:min-h-[44px] component:[.site-header_&]:w-[44px] component:[.site-header_&]:items-center component:[.site-header_&]:justify-center
  component:[.site-header_&]:text-[color:#111827]
  component:[.site-header_&]:[transition:color_var(--header-motion),_background_var(--header-motion),_box-shadow_var(--header-motion),_transform_var(--header-motion)]
  component:[.site-header_&]:[border-radius:12px] component:[.site-header_&]:[border:1px_solid_#17213312] component:[.site-header_&]:[background:#ffffff50]
  component:[.site-header_&:hover]:[transform:translateY(-2px)] component:[.site-header_&:hover]:text-[color:var(--header-link-hover)]
  component:[.site-header_&:hover]:[box-shadow:0_4px_12px_#17213310] component:[.site-header_&:hover]:[background:#ffffffa0] component:max-767:[.site-header_&]:min-h-[42px]
  component:max-767:[.site-header_&]:w-[38px]
`} aria-label={`Tài khoản ${session.user.fullName}`} title="Tài khoản"><StoreIcon name="user" size={26} /></summary>
            <div className={`
header-session
  component:[grid-column:1_/_-1] component:flex component:min-h-[52px] component:min-w-0 component:flex-wrap component:items-center component:mt-[12px]
  component:justify-between component:gap-y-[8px] component:gap-x-[16px] component:pt-[6px] component:pb-[6px] component:[border-top-width:1px]
  component:[border-top-style:solid] component:[border-top-color:#17213320] component:max-767:[grid-row:3] component:max-767:mt-0 component:[.site-header_&]:absolute
  component:[.site-header_&]:top-[calc(100%_+_12px)] component:[.site-header_&]:right-0 component:[.site-header_&]:flex
  component:[.site-header_&]:w-[min(300px,_calc(100vw_-_32px))] component:[.site-header_&]:flex-col component:[.site-header_&]:items-stretch
  component:[.site-header_&]:[box-shadow:0_12px_30px_#17213318] component:[.site-header_&]:[padding:20px] component:[.site-header_&]:[margin:0px]
  component:[.site-header_&]:[border-radius:14px] component:[.site-header_&]:[border:1px_solid_#e5e7eb] component:[.site-header_&]:[gap:10px]
  component:[.site-header_&]:[background:white]
`}>
              <p className={`
header-greeting
  component:flex component:min-w-0 component:flex-[1] component:items-center component:[line-height:22px] component:text-[color:#354054] component:[gap:6px]
  component:[&_>_span]:shrink-[0] component:max-767:text-[length:13px] component:[.site-header_&]:flex component:[.site-header_&]:flex-col
  component:[.site-header_&]:items-start
`}><span>Xin chào,</span><strong className={`
header-user-name
  component:min-w-0 component:[overflow:hidden] component:[font-weight:600] component:text-ellipsis component:whitespace-nowrap component:text-[color:#172133]
  component:[.site-header_&]:max-w-full
`} title={session.user.fullName}>{session.user.fullName}</strong></p>
              {typeof session.user.role === 'string' && session.user.role.toLowerCase() === 'admin' && <Link className={`
admin-entry-link
  component:inline-flex component:min-h-[44px] component:shrink-[0] component:items-center component:text-[length:13px] component:text-[color:#1747b2]
  component:[font-weight:600] component:[&:hover]:underline-offset-[3px] component:[&:hover]:[text-decoration-line:underline]
  component:[&:hover]:[text-decoration-style:solid] component:[&:hover]:[text-decoration-color:currentColor] component:[&:hover]:[text-decoration-thickness:auto]
`} to={paths.admin}>Quản trị</Link>}
              <Link className={`
admin-entry-link
  component:inline-flex component:min-h-[44px] component:shrink-[0] component:items-center component:text-[length:13px] component:text-[color:#1747b2]
  component:[font-weight:600] component:[&:hover]:underline-offset-[3px] component:[&:hover]:[text-decoration-line:underline]
  component:[&:hover]:[text-decoration-style:solid] component:[&:hover]:[text-decoration-color:currentColor] component:[&:hover]:[text-decoration-thickness:auto]
`} to={paths.profile}>Hồ sơ cá nhân</Link>
              <button className={`
logout-button
  component:min-h-[40px] component:shrink-[0] component:text-[length:13px] component:text-[color:#172133] component:[line-height:22px] component:[font-weight:600]
  component:[padding:8px_14px_8px_14px] component:[border-radius:6px] component:[border:1px_solid_#17213333] component:[&:hover]:[background:#ffffff50]
  component:[&:disabled]:[cursor:wait] component:[&:disabled]:opacity-[.7] override:[.admin-shell_&]:text-[color:var(--color-brand)]
  override:[.admin-shell_&]:[border-color:var(--color-line)] override:[.admin-access-page_&]:text-[color:var(--color-brand)]
  override:[.admin-access-page_&]:[border-color:var(--color-line)] override:[.admin-shell_&:hover]:[background:var(--color-hero)]
  override:[.admin-access-page_&:hover]:[background:var(--color-hero)]
`} type="button" disabled={logoutPending} onClick={handleLogout} aria-busy={logoutPending}>{logoutPending ? 'Đang đăng xuất…' : 'Đăng xuất'}</button>
              {logoutError?.token === session.token && <p className={`
header-auth-error
  component:mt-[6px] component:mb-[6px] component:w-full component:[line-height:22px] component:[overflow-wrap:anywhere] component:text-[color:#991b1b]
  component:[padding:10px_12px_10px_12px] component:[border-radius:8px] component:[border:1px_solid_#fecaca] component:[background:#fef2f2]
`} role="alert" tabIndex={-1} ref={errorRef}>{logoutError.message}</p>}
            </div>
          </details>}
          <Link className={`
header-action cart-action
  component:flex component:min-h-[44px] component:items-center component:[font-weight:600] component:whitespace-nowrap component:text-[color:#172133] component:[gap:12px]
  component:[&:hover]:text-[color:#1747b2] component:max-1023:w-[36px] component:max-1023:justify-center component:max-767:w-[40px] component:[.site-header_&]:flex
  component:[.site-header_&]:min-h-[44px] component:[.site-header_&]:w-[44px] component:[.site-header_&]:items-center component:[.site-header_&]:justify-center
  component:[.site-header_&]:text-[color:#111827]
  component:[.site-header_&]:[transition:color_var(--header-motion),_background_var(--header-motion),_box-shadow_var(--header-motion),_transform_var(--header-motion)]
  component:[.site-header_&]:[border-radius:12px] component:[.site-header_&]:[border:1px_solid_#17213312] component:[.site-header_&]:[background:#ffffff50]
  component:[.site-header_&:hover]:[transform:translateY(-2px)] component:[.site-header_&:hover]:text-[color:var(--header-link-hover)]
  component:[.site-header_&:hover]:[box-shadow:0_4px_12px_#17213310] component:[.site-header_&:hover]:[background:#ffffffa0] component:max-767:[.site-header_&]:min-h-[42px]
  component:max-767:[.site-header_&]:w-[38px]
`} to={paths.cart} aria-label={`Giỏ hàng (${cartCount})`} title="Giỏ hàng">
            <span className="cart-icon-wrap component:relative component:inline-flex"><StoreIcon name="cart" size={30} /><span key={cartCount} className={(`cart-count${cartBouncing ? ' is-bouncing' : ''}` || '') + " component:absolute component:top-[-5px] component:right-[-6px] component:grid component:h-[16px] component:min-w-[16px] component:place-items-center component:pl-[4px] component:pr-[4px] component:text-[length:10px] component:text-[color:white] component:[font-weight:600] component:[border-radius:100px] component:[background:#ef4444] component:[.site-header_&]:top-[-7px] component:[.site-header_&]:right-[-7px] component:[.site-header_&]:text-[color:white] component:[.site-header_&]:[background:var(--header-cart)] component:[.site-header_&.is-bouncing]:[animation-name:header-cart-bounce] component:[.site-header_&.is-bouncing]:[animation-duration:.6s] component:[.site-header_&.is-bouncing]:[animation-timing-function:ease] component:[.site-header_&.is-bouncing]:[animation-delay:0s] component:[.site-header_&.is-bouncing]:[animation-iteration-count:1] component:[.site-header_&.is-bouncing]:[animation-direction:normal] component:[.site-header_&.is-bouncing]:[animation-fill-mode:both] component:[.site-header_&.is-bouncing]:[animation-play-state:running]"} aria-hidden="true">{cartCount}</span></span>
          </Link>
        </nav>
        <button type="button" className={`
header-icon mobile-menu-toggle
  component:[.site-header_&]:hidden component:[.site-header_&]:min-h-[44px] component:[.site-header_&]:w-[36px] component:[.site-header_&]:place-items-center
  component:[.site-header_&]:text-[color:#172133] component:max-1023:[.site-header_&]:grid component:max-767:[.site-header_&]:w-[34px]
`} ref={menuRef} aria-label="Mở menu điều hướng"
          aria-expanded={menuOpen} aria-controls="store-navigation" onClick={() => { setMenuOpen(!menuOpen); setSearchOpen(false); }}>
          <StoreIcon name="menu" size={24} />
        </button>
        </div>
      </div>
    </header>
  );
}
