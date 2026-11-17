import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import { AuthApiError, logoutAccount } from '../../services/authApi.js';
import { clearAuthSession, useAuthSession } from '../../services/authSession.js';
import SearchForm from './SearchForm.jsx';
import StoreIcon from '../StoreIcon.jsx';

export default function Header({ cartCount = 0, accountLabel = 'Tài khoản' }) {
  const session = useAuthSession();
  const navigate = useNavigate();
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutError, setLogoutError] = useState(null);
  const requestRef = useRef(null);
  const errorRef = useRef(null);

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
    <header className="site-header">
      <div className={`store-container header-content${session ? ' is-authenticated' : ''}`}>
        <Link className="brand" to={paths.home} aria-label="TECHSTORE — Trang chủ">
          TECH<span>STORE</span>
        </Link>
        <SearchForm />
        <nav className="header-actions" aria-label="Tài khoản và mua sắm">
          {!session && (
            <Link className="header-action" to={paths.login} aria-label={accountLabel}>
              <StoreIcon name="user" size={26} />
              <span className="action-label">{accountLabel === 'Tài khoản' ? 'Đăng nhập' : accountLabel}</span>
            </Link>
          )}
          <Link className="header-action cart-action" to={paths.cart} aria-label={`Giỏ hàng (${cartCount})`}>
            <span className="cart-icon-wrap"><StoreIcon name="cart" size={30} /><span className="cart-count" aria-hidden="true">{cartCount}</span></span>
            <span className="action-label">Giỏ hàng</span>
          </Link>
        </nav>
        {session && (
          <div className="header-session">
            <p className="header-greeting">
              <span>Xin chào,</span>
              <strong className="header-user-name" title={session.user.fullName}>{session.user.fullName}</strong>
            </p>
            {typeof session.user.role === 'string' && session.user.role.toLowerCase() === 'admin' && (
              <Link className="admin-entry-link" to={paths.admin}>Quản trị</Link>
            )}
            <button className="logout-button" type="button" disabled={logoutPending} onClick={handleLogout} aria-busy={logoutPending}>
              {logoutPending ? 'Đang đăng xuất…' : 'Đăng xuất'}
            </button>
            {logoutError?.token === session.token && (
              <p className="header-auth-error" role="alert" tabIndex={-1} ref={errorRef}>
                {logoutError.message}
              </p>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
