import { useEffect, useRef, useState } from 'react';
import { clearAuthSession, useAuthSession } from '../services/authSession.js';
import { listAdminUsers, setAdminUserStatus } from '../services/adminUsersApi.js';
import StoreIcon from '../components/StoreIcon.jsx';



const pageSize = 10;
const emptyList = { items: [], totalCount: 0, totalPages: 1 };
const formatDate = (value) => new Date(value).toLocaleDateString('vi-VN');

export default function AdminUsersPage() {
  const session = useAuthSession();
  const token = session?.token;
  const [search, setSearch] = useState('');
  const [email, setEmail] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(emptyList);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState(null);
  const [listError, setListError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [reload, setReload] = useState(0);
  const mutationRef = useRef(null);

  useEffect(() => {
    document.title = 'Quản lý người dùng | TECHSTORE Admin';
    return () => {
      document.title = 'TECHSTORE';
      mutationRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setLoading(true);
    setListError('');
    listAdminUsers(token, { email, page, pageSize }, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult(data);
      })
      .catch((cause) => {
        if (controller.signal.aborted) return;
        if (cause?.status === 401) clearAuthSession(token);
        setResult(emptyList);
        setListError(cause?.message || 'Không thể tải danh sách người dùng.');
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, email, page, reload]);

  function handleSearch(event) {
    event.preventDefault();
    if (mutationRef.current) return;
    setEmail(search.trim());
    setPage(1);
    setActionError('');
    setNotice('');
    setReload((value) => value + 1);
  }

  async function toggleStatus(user) {
    if (!token || mutationRef.current || loading) return;
    const controller = new AbortController();
    mutationRef.current = controller;
    setPendingId(user.id);
    setActionError('');
    setNotice('');
    try {
      const updated = await setAdminUserStatus(token, user.id, !user.isActive, controller.signal);
      if (controller.signal.aborted) return;
      setResult((current) => ({ ...current, items: current.items.map((item) => item.id === updated.id ? updated : item) }));
      setNotice(`Đã ${updated.isActive ? 'mở khóa' : 'khóa'} tài khoản ${updated.email}.`);
      setReload((value) => value + 1);
    } catch (cause) {
      if (controller.signal.aborted) return;
      if (cause?.status === 401) clearAuthSession(token);
      setActionError(cause?.message || 'Không thể cập nhật trạng thái tài khoản.');
    } finally {
      if (!controller.signal.aborted) setPendingId(null);
      mutationRef.current = null;
    }
  }

  const busy = pendingId !== null;
  const firstItem = result.totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, result.totalCount);

  return (
    <>
      <div className={`
admin-page-heading
  override:flex override:items-start override:justify-between override:[gap:20px] override:[&_h1]:text-[length:26px] override:[&_h1]:[line-height:36px]
  override:[&_h1]:[font-weight:700] override:[&_h1]:[--tw-tracking:-.6px] override:[&_h1]:tracking-[-.6px] override:[&_p]:mt-[3px] override:[&_p]:[line-height:22px]
  override:[&_p]:text-[color:var(--color-muted)] override:max-767:flex-wrap override:max-767:[gap:16px] override:max-767:[&_h1]:text-[length:23px]
  override:max-767:[&_h1]:[line-height:32px] override:max-767:[&_p]:text-[length:13px]
`}>
        <div>
          <h1>QUẢN LÝ NGƯỜI DÙNG</h1>
          <p>Tìm theo email, khóa và mở khóa tài khoản.</p>
        </div>
        <button type="button" className={`
admin-users-refresh
  override:min-h-[40px] override:text-[length:13px] override:[padding:8px_14px_8px_14px] override:[border-radius:7px] override:[border:1px_solid_var(--color-line)]
  override:[background:white] override:[&:hover]:[background:var(--color-hero)] override:[&:disabled]:[cursor:not-allowed] override:[&:disabled]:opacity-[.5]
  override:[&:focus-visible]:[outline:2px_solid_var(--color-brand)] override:[&:focus-visible]:[outline-offset:2px]
`} disabled={loading || busy}
          onClick={() => setReload((value) => value + 1)}>Tải lại</button>
      </div>
      <p className="admin-users-hint override:mt-[12px] override:text-[length:13px] override:text-[color:var(--color-muted)] override:[line-height:22px]">Tài khoản bị khóa không thể đăng nhập hoặc tiếp tục sử dụng phiên đăng nhập hiện tại.</p>
      {actionError && <p className={`
admin-users-alert admin-users-error
  override:mt-[16px] override:text-[length:14px] override:[overflow-wrap:anywhere] override:[line-height:22px] override:text-[color:#991b1b]
  override:[padding:12px_16px_12px_16px] override:[border-radius:8px] override:[border:1px_solid_#fecaca] override:[background:#fef2f2] override:[.admin-users-panel_&]:mt-0
  override:[.admin-users-panel_&]:mb-[16px]
`} role="alert">{actionError}</p>}
      {notice && <p className={`
admin-users-alert admin-users-success
  override:mt-[16px] override:text-[length:14px] override:[overflow-wrap:anywhere] override:[line-height:22px] override:text-[color:#166534]
  override:[padding:12px_16px_12px_16px] override:[border-radius:8px] override:[border:1px_solid_#bbf7d0] override:[background:#f0fdf4] override:[.admin-users-panel_&]:mt-0
  override:[.admin-users-panel_&]:mb-[16px]
`} role="status">{notice}</p>}

      <section className={`
admin-orders-panel admin-users-panel
  override:mt-[36px] override:[scroll-margin-top:24px] override:[padding:20px] override:[border-radius:14px] override:[border:1px_solid_var(--color-line)]
  override:[background:white] override:max-767:mt-[24px] override:max-767:[padding:16px]
`} aria-labelledby="admin-users-title" aria-busy={loading}>
        <div className={`
admin-table-toolbar
  override:flex override:flex-wrap override:items-center override:mb-[18px] override:justify-between override:[gap:18px] override:[&_h2]:text-[length:17px]
  override:[&_h2]:[line-height:26px] override:[&_h2]:[font-weight:700] override:max-767:[gap:14px]
`}>
          <h2 id="admin-users-title">DANH SÁCH NGƯỜI DÙNG</h2>
          <form className="admin-users-search override:flex override:flex-wrap override:[gap:10px] override:[&_button:disabled]:[cursor:not-allowed] override:[&_button:disabled]:opacity-[.5] override:max-767:w-full" role="search" onSubmit={handleSearch}>
            <label className={`
admin-search
  override:flex override:h-[40px] override:w-[210px] override:min-w-0 override:items-center override:text-[color:var(--color-muted)] override:[padding:0_12px_0_12px]
  override:[border-radius:7px] override:[border:1px_solid_var(--color-line)] override:[gap:8px] override:[background:var(--color-surface)]
  override:[&:focus-within]:[outline:2px_solid_var(--color-brand)] override:[&:focus-within]:[outline-offset:2px] override:[&_input]:h-full override:[&_input]:w-full
  override:[&_input]:min-w-0 override:[&_input]:text-[length:12px] override:[&_input]:text-[color:var(--color-ink)] override:[&_input]:[outline:none]
  override:[&_input::placeholder]:text-[color:var(--color-muted)] override:[&_input::placeholder]:opacity-[1] override:max-767:h-[44px] override:max-767:w-full
  override:[.admin-users-search_&]:w-[270px] override:max-767:[.admin-users-search_&]:h-[44px] override:max-767:[.admin-users-search_&]:w-full
`} htmlFor="admin-user-email">
              <StoreIcon name="search" size={16} />
              <span className="sr-only">Tìm theo email</span>
              <input id="admin-user-email" type="search" maxLength={150} value={search} disabled={busy}
                onChange={(event) => setSearch(event.target.value)} placeholder="Nhập email cần tìm…" />
            </label>
            <button type="submit" className={`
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
`} disabled={busy}>Tìm kiếm</button>
          </form>
        </div>
        {listError && (
          <div className={`
admin-users-alert admin-users-error
  override:mt-[16px] override:text-[length:14px] override:[overflow-wrap:anywhere] override:[line-height:22px] override:text-[color:#991b1b]
  override:[padding:12px_16px_12px_16px] override:[border-radius:8px] override:[border:1px_solid_#fecaca] override:[background:#fef2f2] override:[.admin-users-panel_&]:mt-0
  override:[.admin-users-panel_&]:mb-[16px]
`} role="alert">
            <p>{listError}</p>
            <button type="button" className={`
admin-text-button
  override:inline-flex override:min-h-[40px] override:items-center override:text-left override:text-[color:var(--color-brand)] override:[&:hover]:underline-offset-[3px]
  override:[&:hover]:[text-decoration-line:underline] override:[&:hover]:[text-decoration-style:solid] override:[&:hover]:[text-decoration-color:currentColor]
  override:[&:hover]:[text-decoration-thickness:auto] override:[.admin-empty-state_&]:mt-[6px]
`} onClick={() => setReload((value) => value + 1)}>Thử lại</button>
          </div>
        )}
        <div className="admin-table-scroll override:[overflow-x:auto] override:[border-radius:7px]">
          <table className={`
admin-orders-table admin-users-table
  override:w-full override:min-w-[980px] override:[border-collapse:collapse] override:text-left override:text-[length:12px] override:whitespace-nowrap
  override:[&_thead]:text-[length:10px] override:[&_thead]:text-[color:#5c7090] override:[&_thead]:[background:var(--color-surface)] override:[&_thead_th]:h-[45px]
  override:[&_thead_th]:[font-weight:600] override:[&_th]:[padding:12px] override:[&_td]:[padding:12px] override:[&_tbody_tr]:h-[70px]
  override:[&_tbody_tr]:[border-bottom-width:1px] override:[&_tbody_tr]:[border-bottom-style:solid] override:[&_tbody_tr]:[border-bottom-color:var(--color-line)]
  override:[&_tbody_th]:[font-weight:500]
`}>
            <thead>
              <tr>
                <th scope="col">ID</th><th scope="col">Họ tên</th><th scope="col">Email</th>
                <th scope="col">Số điện thoại</th><th scope="col">Vai trò</th>
                <th scope="col">Ngày tạo</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="admin-empty-state override:h-[180px] override:text-center override:text-[color:var(--color-muted)]">Đang tải danh sách người dùng…</td></tr>
              ) : result.items.length === 0 ? (
                <tr><td colSpan={8} className="admin-empty-state override:h-[180px] override:text-center override:text-[color:var(--color-muted)]">
                  {listError ? 'Chưa tải được danh sách người dùng.' : email ? 'Không tìm thấy người dùng có email phù hợp.' : 'Chưa có người dùng.'}
                </td></tr>
              ) : result.items.map((user) => {
                const isSelf = user.id === session?.user.id;
                return (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <th scope="row">{user.fullName}{isSelf && <small className="admin-user-self override:mt-[4px] override:block override:text-[length:11px] override:text-[color:var(--color-muted)]">Tài khoản của bạn</small>}</th>
                    <td>{user.email}</td><td>{user.phone || '—'}</td>
                    <td>{user.role.toLowerCase() === 'admin' ? 'Quản trị viên' : 'Khách hàng'}</td>
                    <td className="admin-order-date override:text-[color:var(--color-muted)]">{formatDate(user.createdAt)}</td>
                    <td><span className={(`admin-status ${user.isActive ? 'admin-status-completed' : 'admin-status-cancelled'}` || '') + " override:inline-block override:min-w-[126px] override:text-center override:text-[length:11px] override:[line-height:16px] override:[padding:7px_12px_7px_12px] override:[border-radius:100px] override:[&:where(.admin-status-completed)]:text-[color:#166534] override:[&:where(.admin-status-completed)]:[background:#dcfce7] override:[&:where(.admin-status-cancelled)]:text-[color:#991b1b] override:[&:where(.admin-status-cancelled)]:[background:#fee2e2]"}>
                      {user.isActive ? 'Đang hoạt động' : 'Đã khóa'}
                    </span></td>
                    <td>
                      <button type="button" className={(`admin-user-action ${user.isActive ? 'admin-user-lock' : 'admin-user-unlock'}` || '') + " override:min-h-[40px] override:text-[length:13px] override:[padding:8px_14px_8px_14px] override:[border-radius:7px] override:[border:1px_solid_var(--color-line)] override:[background:white] override:[&:where(.admin-user-lock)]:text-[color:#991b1b] override:[&:where(.admin-user-lock)]:[border-color:#fecaca] override:[&:where(.admin-user-lock):hover]:[background:#fef2f2] override:[&:where(.admin-user-unlock)]:text-[color:#166534] override:[&:where(.admin-user-unlock)]:[border-color:#bbf7d0] override:[&:where(.admin-user-unlock):hover]:[background:#f0fdf4] override:[&:disabled]:[cursor:not-allowed] override:[&:disabled]:opacity-[.5] override:[&:focus-visible]:[outline:2px_solid_var(--color-brand)] override:[&:focus-visible]:[outline-offset:2px]"}
                        disabled={busy || isSelf} aria-label={`${user.isActive ? 'Khóa' : 'Mở khóa'} tài khoản ${user.email}`}
                        title={isSelf ? 'Bạn không thể tự khóa tài khoản đang đăng nhập.' : undefined}
                        onClick={() => toggleStatus(user)}>
                        {pendingId === user.id ? 'Đang lưu…' : user.isActive ? 'Khóa' : 'Mở khóa'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!loading && !listError && (
          <div className={`
admin-table-footer
  override:flex override:flex-wrap override:items-center override:mt-[8px] override:justify-between override:text-[length:12px] override:text-[color:var(--color-muted)]
  override:[gap:12px] override:max-767:items-start
`}>
            <p role="status">Hiển thị {firstItem}–{lastItem} / {result.totalCount} người dùng</p>
            <nav className={`
admin-pagination
  override:flex override:items-center override:[gap:4px] override:[&_>_span]:mr-[8px] override:[&_button]:min-h-[40px] override:[&_button]:min-w-[36px]
  override:[&_button]:[border-radius:6px] override:[&_button[aria-current]]:text-[color:var(--color-brand)] override:[&_button[aria-current]]:[background:var(--color-hero)]
  override:[&_button:disabled]:[cursor:not-allowed] override:[&_button:disabled]:opacity-[.4] override:max-767:ml-auto
`} aria-label="Phân trang người dùng">
              <span>Trang {page} / {result.totalPages}</span>
              <button type="button" aria-label="Trang trước" disabled={page <= 1 || busy}
                onClick={() => setPage((value) => value - 1)}>‹</button>
              <button type="button" aria-label="Trang sau" disabled={page >= result.totalPages || busy}
                onClick={() => setPage((value) => value + 1)}>›</button>
            </nav>
          </div>
        )}
      </section>
    </>
  );
}
