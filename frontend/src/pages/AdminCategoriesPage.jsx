import { useEffect, useMemo, useRef, useState } from 'react';
import { clearAuthSession, useAuthSession } from '../services/authSession.js';
import {
  CategoryApiError, listAdminCategories, createAdminCategory,
  updateAdminCategory, deleteAdminCategory,
} from '../services/adminCategoriesApi.js';



const emptyForm = { name: '', slug: '' };

export default function AdminCategoriesPage() {
  const session = useAuthSession();
  const token = session?.token;
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [query, setQuery] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const nameRef = useRef(null);

  useEffect(() => {
    document.title = 'Quản lý danh mục | TECHSTORE Admin';
    return () => { document.title = 'TECHSTORE'; };
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    listAdminCategories(token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setCategories(Array.isArray(data) ? data : []);
      })
      .catch((cause) => {
        if (controller.signal.aborted) return;
        if (cause instanceof CategoryApiError && cause.status === 401) clearAuthSession(token);
        setError(cause instanceof CategoryApiError ? cause.message : 'Không thể tải danh mục.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [token, reloadKey]);

  const filtered = useMemo(() => categories.filter((category) =>
    `${category.name} ${category.slug}`.toLocaleLowerCase('vi-VN')
      .includes(query.trim().toLocaleLowerCase('vi-VN'))), [categories, query]);

  function showCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setNotice('');
    setFormVisible(true);
    window.setTimeout(() => nameRef.current?.focus(), 0);
  }

  function showEdit(category) {
    setEditingId(category.id);
    setForm({ name: category.name, slug: category.slug });
    setError('');
    setNotice('');
    setFormVisible(true);
    window.setTimeout(() => nameRef.current?.focus(), 0);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!token || busy) return;
    const name = form.name.trim();
    if (!name || name.length > 100) {
      setError('Tên danh mục phải có từ 1 đến 100 ký tự.');
      return;
    }
    if (form.slug.trim().length > 120) {
      setError('Slug tối đa 120 ký tự.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const values = { name, slug: form.slug.trim() || null };
      if (editingId === null) await createAdminCategory(token, values);
      else await updateAdminCategory(token, editingId, values);
      setNotice(editingId === null ? 'Thêm danh mục thành công.' : 'Cập nhật danh mục thành công.');
      setFormVisible(false);
      setForm(emptyForm);
      setEditingId(null);
      setReloadKey((key) => key + 1);
    } catch (cause) {
      if (cause instanceof CategoryApiError && cause.status === 401) clearAuthSession(token);
      setError(cause instanceof CategoryApiError ? cause.message : 'Không thể lưu danh mục.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(category) {
    if (!token || busy || !window.confirm(`Xóa danh mục "${category.name}"? Chỉ danh mục không có sản phẩm mới được xóa.`)) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await deleteAdminCategory(token, category.id);
      setNotice(`Đã xóa danh mục "${category.name}".`);
      setReloadKey((key) => key + 1);
    } catch (cause) {
      if (cause instanceof CategoryApiError && cause.status === 401) clearAuthSession(token);
      setError(cause instanceof CategoryApiError ? cause.message : 'Không thể xóa danh mục.');
    } finally {
      setBusy(false);
    }
  }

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
          <h1>QUẢN LÝ DANH MỤC</h1>
          <p>Thêm, sửa và xóa danh mục sản phẩm TECHSTORE (TM-11).</p>
        </div>
        <button type="button" className={`
primary-button admin-list-button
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
  override:[.admin-shell_&:hover]:[background:#1d4ed8] override:[.admin-access-page_&:hover]:[background:#1d4ed8] override:min-h-[44px] override:whitespace-nowrap
  override:[padding:10px_24px_10px_24px] override:[.category-form-actions_&]:[padding:10px_18px_10px_18px] override:[.product-actions_&]:[padding:10px_16px_10px_16px]
  override:[.product-actions_&]:[border-radius:7px] override:[.admin-users-search_&]:min-h-[40px] override:[.admin-users-search_&]:text-[length:13px]
  override:[.admin-users-search_&]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&]:min-h-[44px] override:[.profile-card_&]:self-start
`} onClick={showCreate} disabled={busy}>
          + Thêm danh mục
        </button>
      </div>
      <p className="admin-preview-note override:mt-[12px] override:text-[length:12px] override:text-[color:var(--color-muted)] override:[line-height:20px]">Dữ liệu lấy trực tiếp từ Backend API và SQL Server.</p>
      {error && <div className={`
category-alert category-alert-error
  override:mt-[18px] override:text-[length:13px] override:[line-height:21px] override:text-[color:#991b1b] override:[padding:14px_16px_14px_16px]
  override:[border-radius:8px] override:[background:#fee2e2]
`} role="alert">{error}</div>}
      {notice && <div className={`
category-alert category-alert-success
  override:mt-[18px] override:text-[length:13px] override:[line-height:21px] override:text-[color:#166534] override:[padding:14px_16px_14px_16px]
  override:[border-radius:8px] override:[background:#dcfce7]
`} role="status">{notice}</div>}

      {formVisible && (
        <section className={`
admin-orders-panel category-form-card
  override:mt-[22px] override:[scroll-margin-top:24px] override:[padding:20px] override:[border-radius:14px] override:[border:1px_solid_var(--color-line)]
  override:[background:white] override:max-767:mt-[22px] override:max-767:[padding:16px] override:[&_h2]:mb-[18px] override:[&_h2]:text-[length:18px]
  override:[&_h2]:[font-weight:700]
`} aria-labelledby="category-form-title">
          <h2 id="category-form-title">{editingId === null ? 'Thêm danh mục mới' : 'Chỉnh sửa danh mục'}</h2>
          <form onSubmit={handleSubmit} className={`
category-form
  override:grid override:max-w-[560px] override:[gap:10px] override:[&_label]:mt-[6px] override:[&_label]:text-[length:13px] override:[&_label]:[font-weight:600]
  override:[&_input]:min-h-[44px] override:[&_input]:w-full override:[&_input]:[padding:10px_12px_10px_12px] override:[&_input]:[border-radius:7px]
  override:[&_input]:[border:1px_solid_var(--color-line)] override:[&_input]:[background:white] override:[&_input:focus-visible]:[outline:2px_solid_var(--color-brand)]
  override:[&_input:focus-visible]:[outline-offset:2px] override:[&_p]:text-[length:12px] override:[&_p]:text-[color:var(--color-muted)]
`}>
            <label htmlFor="category-name">Tên danh mục <span aria-hidden="true">*</span></label>
            <input id="category-name" ref={nameRef} required maxLength={100} value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ví dụ: Laptop" />
            <label htmlFor="category-slug">Slug (không bắt buộc)</label>
            <input id="category-slug" maxLength={120} value={form.slug}
              onChange={(event) => setForm({ ...form, slug: event.target.value })} placeholder="Để trống để tự tạo từ tên" />
            <p>Slug được chuẩn hóa thành chữ thường, chữ số và dấu gạch ngang.</p>
            <div className="category-form-actions override:mt-[10px] override:flex override:flex-wrap override:[gap:12px]">
              <button className={`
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
`} type="submit" disabled={busy}>{busy ? 'Đang lưu…' : (editingId === null ? 'Thêm danh mục' : 'Lưu thay đổi')}</button>
              <button className={`
category-plain-button
  override:[padding:10px_18px_10px_18px] override:[border-radius:7px] override:[border:1px_solid_var(--color-line)] override:[background:white]
  override:[&:disabled]:[cursor:not-allowed] override:[&:disabled]:opacity-[.5]
`} type="button" disabled={busy} onClick={() => setFormVisible(false)}>Hủy</button>
            </div>
          </form>
        </section>
      )}

      <section className={`
admin-orders-panel category-list-panel
  component:flex component:flex-col component:[border-right-width:1px] component:[border-right-style:solid] component:[border-right-color:#ececec]
  component:[padding:18px_10px_14px_10px] component:[background:#fafafa] component:max-767:[border-right-width:0] component:max-767:[border-right-style:none]
  component:max-767:[border-right-color:currentColor] component:max-767:[border-bottom-width:1px] component:max-767:[border-bottom-style:solid]
  component:max-767:[border-bottom-color:#e9e9e9] component:max-767:[padding:12px] override:mt-[26px] override:[scroll-margin-top:24px] override:[padding:20px]
  override:[border-radius:14px] override:[border:1px_solid_var(--color-line)] override:[background:white] override:max-767:mt-[26px] override:max-767:[padding:16px]
`} aria-labelledby="category-list-title">
        <div className={`
admin-table-toolbar
  override:flex override:flex-wrap override:items-center override:mb-[18px] override:justify-between override:[gap:18px] override:[&_h2]:text-[length:17px]
  override:[&_h2]:[line-height:26px] override:[&_h2]:[font-weight:700] override:max-767:[gap:14px]
`}>
          <h2 id="category-list-title">DANH SÁCH DANH MỤC</h2>
          <label className={`
admin-search category-search
  override:flex override:h-[40px] override:w-[min(260px,_100%)] override:min-w-0 override:items-center override:text-[color:var(--color-muted)]
  override:[padding:0_12px_0_12px] override:[border-radius:7px] override:[border:1px_solid_var(--color-line)] override:[gap:8px] override:[background:var(--color-surface)]
  override:[&:focus-within]:[outline:2px_solid_var(--color-brand)] override:[&:focus-within]:[outline-offset:2px] override:[&_input]:h-full override:[&_input]:w-full
  override:[&_input]:min-w-0 override:[&_input]:text-[length:12px] override:[&_input]:text-[color:var(--color-ink)] override:[&_input]:[outline:none]
  override:[&_input::placeholder]:text-[color:var(--color-muted)] override:[&_input::placeholder]:opacity-[1] override:max-767:h-[44px] override:max-767:w-full
  override:[.admin-users-search_&]:w-[270px] override:max-767:[.admin-users-search_&]:h-[44px] override:max-767:[.admin-users-search_&]:w-full
`}>
            <span className="sr-only">Tìm theo tên hoặc slug</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm theo tên hoặc slug…" />
          </label>
        </div>
        <div className="admin-table-scroll override:[overflow-x:auto] override:[border-radius:7px]">
          <table className={`
admin-orders-table category-table
  override:w-full override:min-w-[560px] override:[border-collapse:collapse] override:text-left override:text-[length:12px] override:whitespace-nowrap
  override:[&_thead]:text-[length:10px] override:[&_thead]:text-[color:#5c7090] override:[&_thead]:[background:var(--color-surface)] override:[&_thead_th]:h-[45px]
  override:[&_thead_th]:[font-weight:600] override:[&_th]:[padding:14px] override:[&_td]:[padding:14px] override:[&_tbody_tr]:h-[62px]
  override:[&_tbody_tr]:[border-bottom-width:1px] override:[&_tbody_tr]:[border-bottom-style:solid] override:[&_tbody_tr]:[border-bottom-color:var(--color-line)]
  override:[&_tbody_th]:[font-weight:500]
`}>
            <thead><tr><th scope="col">ID</th><th scope="col">Tên danh mục</th><th scope="col">Slug</th><th scope="col">Thao tác</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="admin-empty-state override:h-[180px] override:text-center override:text-[color:var(--color-muted)]">Đang tải danh mục…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="admin-empty-state override:h-[180px] override:text-center override:text-[color:var(--color-muted)]">{error ? 'Chưa tải được danh mục.' : 'Không có danh mục phù hợp.'}</td></tr>
              ) : filtered.map((category) => (
                <tr key={category.id}>
                  <td>{category.id}</td><th scope="row">{category.name}</th><td>{category.slug}</td>
                  <td className="category-actions override:flex override:items-center override:[gap:18px] override:[&_button:disabled]:[cursor:not-allowed] override:[&_button:disabled]:opacity-[.5]">
                    <button type="button" className={`
admin-text-button
  override:inline-flex override:min-h-[40px] override:items-center override:text-left override:text-[color:var(--color-brand)] override:[&:hover]:underline-offset-[3px]
  override:[&:hover]:[text-decoration-line:underline] override:[&:hover]:[text-decoration-style:solid] override:[&:hover]:[text-decoration-color:currentColor]
  override:[&:hover]:[text-decoration-thickness:auto] override:[.admin-empty-state_&]:mt-[6px]
`} disabled={busy} onClick={() => showEdit(category)}>Sửa</button>
                    <button type="button" className={`
category-delete-button
  override:text-[length:13px] override:text-[color:#b91c1c] override:[&:hover]:[text-decoration-line:underline] override:[&:hover]:[text-decoration-style:solid]
  override:[&:hover]:[text-decoration-color:currentColor] override:[&:hover]:[text-decoration-thickness:auto] override:[&:disabled]:[cursor:not-allowed]
  override:[&:disabled]:opacity-[.5]
`} disabled={busy} onClick={() => handleDelete(category)}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`
category-count
  override:pt-[14px] override:text-[length:12px] override:text-[color:var(--color-muted)] override:[border-top-width:1px] override:[border-top-style:solid]
  override:[border-top-color:var(--color-line)]
`}>{filtered.length} / {categories.length} danh mục. Danh mục có sản phẩm được bảo vệ trên server.</p>
      </section>
    </>
  );
}
