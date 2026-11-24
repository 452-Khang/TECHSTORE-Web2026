import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, Outlet } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import { AdminApiError, getAdminDashboard } from '../../services/adminApi.js';
import { clearAuthSession, useAuthSession } from '../../services/authSession.js';

export default function AdminAccess() {
  const session = useAuthSession();
  const token = session?.token;
  const [access, setAccess] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const errorRef = useRef(null);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    getAdminDashboard(token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setAccess({ token, attempt, data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setAccess({ token, attempt, error });
        if (error instanceof AdminApiError && error.status === 401) clearAuthSession(token);
      });
    return () => controller.abort();
  }, [token, attempt]);

  const currentAccess = access?.token === token && access?.attempt === attempt ? access : null;
  useEffect(() => {
    if (currentAccess?.error) errorRef.current?.focus();
  }, [currentAccess]);

  if (!session) {
    return <Navigate to={paths.login} replace state={{ adminLogin: true, sessionExpired: access?.error?.status === 401 }} />;
  }
  if (!currentAccess) {
    return (
      <main className={`
admin-access-page
  override:[--color-ink:#172033] override:[--color-muted:#64748b] override:[--color-line:#dbe2ec] override:[--color-surface:#f5f7fb] override:[--color-hero:#eef4ff]
  override:text-[color:var(--color-ink)] override:grid override:min-h-[100dvh] override:place-items-center override:[padding:24px] override:[background:var(--color-surface)]
`}>
        <div className={`
admin-access-card
  override:w-full override:max-w-[540px] override:[padding:32px] override:[border-radius:14px] override:[border:1px_solid_var(--color-line)] override:[background:white]
  override:[&_h1]:mt-[10px] override:[&_h1]:mb-[10px] override:[&_h1]:text-[length:24px] override:[&_h1]:[line-height:34px] override:[&_h1]:[font-weight:700]
  override:[&_>_p:last-of-type]:[line-height:24px] override:[&_>_p:last-of-type]:text-[color:var(--color-muted)]
`} role="status">
          <p className="hero-eyebrow component:text-[length:12px] component:text-[color:var(--color-brand)] component:[line-height:18px] component:[font-weight:700]">TECHSTORE / ADMIN</p>
          <h1>Đang kiểm tra quyền truy cập…</h1>
        </div>
      </main>
    );
  }
  if (currentAccess.error) {
    const forbidden = currentAccess.error.status === 403;
    return (
      <main className={`
admin-access-page
  override:[--color-ink:#172033] override:[--color-muted:#64748b] override:[--color-line:#dbe2ec] override:[--color-surface:#f5f7fb] override:[--color-hero:#eef4ff]
  override:text-[color:var(--color-ink)] override:grid override:min-h-[100dvh] override:place-items-center override:[padding:24px] override:[background:var(--color-surface)]
`}>
        <div className={`
admin-access-card
  override:w-full override:max-w-[540px] override:[padding:32px] override:[border-radius:14px] override:[border:1px_solid_var(--color-line)] override:[background:white]
  override:[&_h1]:mt-[10px] override:[&_h1]:mb-[10px] override:[&_h1]:text-[length:24px] override:[&_h1]:[line-height:34px] override:[&_h1]:[font-weight:700]
  override:[&_>_p:last-of-type]:[line-height:24px] override:[&_>_p:last-of-type]:text-[color:var(--color-muted)]
`} role="alert" tabIndex={-1} ref={errorRef}>
          <p className="hero-eyebrow component:text-[length:12px] component:text-[color:var(--color-brand)] component:[line-height:18px] component:[font-weight:700]">TECHSTORE / ADMIN</p>
          <h1>{forbidden ? 'Không có quyền truy cập' : 'Chưa thể mở trang quản trị'}</h1>
          <p>{currentAccess.error.message}</p>
          <div className="admin-access-actions override:mt-[24px] override:flex override:flex-wrap override:items-center override:[gap:12px]">
            {!forbidden && <button className={`
primary-button
  component:inline-flex component:min-h-[44px] component:items-center component:justify-center component:text-[length:14px] component:text-[color:white]
  component:[line-height:22px] component:[font-weight:600] component:[transition:background_.15s] component:[padding:11px_24px_11px_24px] component:[border-radius:7px]
  component:[border:1px_solid_transparent] component:[gap:12px] component:[background:#242424] component:[&:hover]:[background:#414141] component:[&:disabled]:[cursor:wait]
  component:[&:disabled]:opacity-[.65] component:[.hero-copy_&]:mt-[28px] component:[.hero-copy_&]:min-h-[42px] component:[.hero-copy_&]:text-[length:12px]
  component:[.hero-copy_&]:[padding:9px_14px_9px_14px] component:[.catalog-filters_&]:mt-[4px] component:[.catalog-filters_&]:min-h-[40px]
  component:[.catalog-filters_&]:text-[length:13px] component:[.catalog-filters_&]:[padding:8px_12px_8px_12px] component:[.catalog-empty_&]:mt-[24px]
  component:[.integration-panel_&]:mt-[28px] component:[.cart-empty_>_&]:min-w-[220px] component:[.cart-empty_>_&]:text-[length:13px]
  component:max-767:[.cart-empty_>_&]:w-full component:max-767:[.cart-empty_>_&]:min-w-0 override:[.cart-view_&]:min-h-[48px] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:text-[color:var(--cart-card)] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[font-weight:600]
  override:[.cart-view_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.cart-view_&]:[border-radius:10px]
  override:[.cart-view_&]:[border:1px_solid_var(--cart-brand)] override:[.cart-view_&]:[background:var(--cart-brand)]
  override:[.cart-view_&:hover:enabled]:[border-color:var(--cart-brand-hover)] override:[.cart-view_&:hover:enabled]:[background:var(--cart-brand-hover)]
  override:[.cart-view_a&:hover]:[border-color:var(--cart-brand-hover)] override:[.cart-view_a&:hover]:[background:var(--cart-brand-hover)]
  override:[.cart-view_&:active]:[transform:translateY(1px)] override:motion-reduce:[.cart-view_&:active]:[transform:none] override:[.co-page_&]:min-h-[48px]
  override:[.co-page_&]:text-[length:14px] override:[.co-page_&]:text-[color:var(--co-card)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:[font-weight:600]
  override:[.co-page_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.co-page_&]:[padding:11px_16px_11px_16px]
  override:[.co-page_&]:[border-radius:10px] override:[.co-page_&]:[border:1px_solid_var(--co-brand)] override:[.co-page_&]:[background:var(--co-brand)]
  override:[.co-page_&:hover:enabled]:text-[color:var(--co-card)] override:[.co-page_&:hover:enabled]:[border-color:var(--co-brand-hover)]
  override:[.co-page_&:hover:enabled]:[background:var(--co-brand-hover)] override:[.co-page_a&:hover]:text-[color:var(--co-card)]
  override:[.co-page_a&:hover]:[border-color:var(--co-brand-hover)] override:[.co-page_a&:hover]:[background:var(--co-brand-hover)]
  override:[.co-page_&:active:enabled]:[transform:translateY(1px)] override:[.co-page_&:disabled]:[cursor:not-allowed]
  override:[.co-page_&:disabled]:text-[color:var(--co-disabled)] override:[.co-page_&:disabled]:opacity-[1] override:[.co-page_&:disabled]:[border-color:var(--co-border)]
  override:[.co-page_&:disabled]:[background:var(--co-surface)] override:motion-reduce:[.co-page_&:active:enabled]:[transform:none]
  override:[.admin-shell_&]:[background:var(--color-brand)] override:[.admin-access-page_&]:[background:var(--color-brand)]
  override:[.admin-shell_&:hover]:[background:#1d4ed8] override:[.admin-access-page_&:hover]:[background:#1d4ed8]
  override:[.category-form-actions_&]:[padding:10px_18px_10px_18px] override:[.product-actions_&]:[padding:10px_16px_10px_16px]
  override:[.product-actions_&]:[border-radius:7px] override:[.admin-users-search_&]:min-h-[40px] override:[.admin-users-search_&]:text-[length:13px]
  override:[.admin-users-search_&]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&]:min-h-[44px] override:[.profile-card_&]:self-start
`} type="button" onClick={() => setAttempt((value) => value + 1)}>Thử lại</button>}
            <Link className={`
logout-button
  component:min-h-[40px] component:shrink-[0] component:text-[length:13px] component:text-[color:#172133] component:[line-height:22px] component:[font-weight:600]
  component:[padding:8px_14px_8px_14px] component:[border-radius:6px] component:[border:1px_solid_#17213333] component:[&:hover]:[background:#ffffff50]
  component:[&:disabled]:[cursor:wait] component:[&:disabled]:opacity-[.7] override:[.admin-shell_&]:text-[color:var(--color-brand)]
  override:[.admin-shell_&]:[border-color:var(--color-line)] override:[.admin-access-page_&]:text-[color:var(--color-brand)]
  override:[.admin-access-page_&]:[border-color:var(--color-line)] override:[.admin-shell_&:hover]:[background:var(--color-hero)]
  override:[.admin-access-page_&:hover]:[background:var(--color-hero)]
`} to={paths.home}>Về cửa hàng</Link>
          </div>
        </div>
      </main>
    );
  }
  return <Outlet context={{ adminName: currentAccess.data.adminName }} />;
}
