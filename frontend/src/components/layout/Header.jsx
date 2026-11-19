import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import { AuthApiError, logoutAccount } from '../../services/authApi.js';
import { clearAuthSession, useAuthSession } from '../../services/authSession.js';
import SearchForm from './SearchForm.jsx';
import StoreIcon from '../StoreIcon.jsx';
import CategoryMenu from './CategoryMenu.jsx';
import './header.css';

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
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' is-menu-open' : ''}${searchOpen ? ' is-search-open' : ''}`} ref={headerRef}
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
      <div className={`store-container header-content${session ? ' is-authenticated' : ''}`}>
        <Link className="brand" to={paths.home} aria-label="TECHSTORE — Trang chủ">
          TECH<span>STORE</span>
        </Link>
        <CategoryMenu showHotline={showHotline} />
        <div className="header-tools">
        <button type="button" className="header-icon mobile-search-toggle" ref={searchRef} aria-label="Mở tìm kiếm"
          aria-expanded={searchOpen} aria-controls="header-search" onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false); }}>
          <StoreIcon name="search" size={22} />
        </button>
        <div id="header-search" className="header-search"><SearchForm /></div>
        <nav className="header-actions" aria-label="Tài khoản và mua sắm">
          {!session && (
            <Link className="header-action" to={paths.login} aria-label={accountLabel} title={accountLabel === 'Tài khoản' ? 'Đăng nhập' : accountLabel}>
              <StoreIcon name="user" size={26} />
            </Link>
          )}
          {session && <details className="header-account" ref={accountRef}>
            <summary className="header-action" aria-label={`Tài khoản ${session.user.fullName}`} title="Tài khoản"><StoreIcon name="user" size={26} /></summary>
            <div className="header-session">
              <p className="header-greeting"><span>Xin chào,</span><strong className="header-user-name" title={session.user.fullName}>{session.user.fullName}</strong></p>
              {typeof session.user.role === 'string' && session.user.role.toLowerCase() === 'admin' && <Link className="admin-entry-link" to={paths.admin}>Quản trị</Link>}
              <Link className="admin-entry-link" to={paths.profile}>Hồ sơ cá nhân</Link>
              <button className="logout-button" type="button" disabled={logoutPending} onClick={handleLogout} aria-busy={logoutPending}>{logoutPending ? 'Đang đăng xuất…' : 'Đăng xuất'}</button>
              {logoutError?.token === session.token && <p className="header-auth-error" role="alert" tabIndex={-1} ref={errorRef}>{logoutError.message}</p>}
            </div>
          </details>}
          <Link className="header-action cart-action" to={paths.cart} aria-label={`Giỏ hàng (${cartCount})`} title="Giỏ hàng">
            <span className="cart-icon-wrap"><StoreIcon name="cart" size={30} /><span key={cartCount} className={`cart-count${cartBouncing ? ' is-bouncing' : ''}`} aria-hidden="true">{cartCount}</span></span>
          </Link>
        </nav>
        <button type="button" className="header-icon mobile-menu-toggle" ref={menuRef} aria-label="Mở menu điều hướng"
          aria-expanded={menuOpen} aria-controls="store-navigation" onClick={() => { setMenuOpen(!menuOpen); setSearchOpen(false); }}>
          <StoreIcon name="menu" size={24} />
        </button>
        </div>
      </div>
    </header>
  );
}
