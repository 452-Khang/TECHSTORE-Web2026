import { useEffect, useMemo, useRef, useState } from 'react';
import { clearAuthSession, useAuthSession } from '../services/authSession.js';
import {
  CategoryApiError, listAdminCategories, createAdminCategory,
  updateAdminCategory, deleteAdminCategory,
} from '../services/adminCategoriesApi.js';
import './admin.css';
import './adminCategories.css';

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
      <div className="admin-page-heading">
        <div>
          <h1>QUẢN LÝ DANH MỤC</h1>
          <p>Thêm, sửa và xóa danh mục sản phẩm TECHSTORE (TM-11).</p>
        </div>
        <button type="button" className="primary-button admin-list-button" onClick={showCreate} disabled={busy}>
          + Thêm danh mục
        </button>
      </div>
      <p className="admin-preview-note">Dữ liệu lấy trực tiếp từ Backend API và SQL Server.</p>
      {error && <div className="category-alert category-alert-error" role="alert">{error}</div>}
      {notice && <div className="category-alert category-alert-success" role="status">{notice}</div>}

      {formVisible && (
        <section className="admin-orders-panel category-form-card" aria-labelledby="category-form-title">
          <h2 id="category-form-title">{editingId === null ? 'Thêm danh mục mới' : 'Chỉnh sửa danh mục'}</h2>
          <form onSubmit={handleSubmit} className="category-form">
            <label htmlFor="category-name">Tên danh mục <span aria-hidden="true">*</span></label>
            <input id="category-name" ref={nameRef} required maxLength={100} value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ví dụ: Laptop" />
            <label htmlFor="category-slug">Slug (không bắt buộc)</label>
            <input id="category-slug" maxLength={120} value={form.slug}
              onChange={(event) => setForm({ ...form, slug: event.target.value })} placeholder="Để trống để tự tạo từ tên" />
            <p>Slug được chuẩn hóa thành chữ thường, chữ số và dấu gạch ngang.</p>
            <div className="category-form-actions">
              <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Đang lưu…' : (editingId === null ? 'Thêm danh mục' : 'Lưu thay đổi')}</button>
              <button className="category-plain-button" type="button" disabled={busy} onClick={() => setFormVisible(false)}>Hủy</button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-orders-panel category-list-panel" aria-labelledby="category-list-title">
        <div className="admin-table-toolbar">
          <h2 id="category-list-title">DANH SÁCH DANH MỤC</h2>
          <label className="admin-search category-search">
            <span className="sr-only">Tìm theo tên hoặc slug</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm theo tên hoặc slug…" />
          </label>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-orders-table category-table">
            <thead><tr><th scope="col">ID</th><th scope="col">Tên danh mục</th><th scope="col">Slug</th><th scope="col">Thao tác</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="admin-empty-state">Đang tải danh mục…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="admin-empty-state">{error ? 'Chưa tải được danh mục.' : 'Không có danh mục phù hợp.'}</td></tr>
              ) : filtered.map((category) => (
                <tr key={category.id}>
                  <td>{category.id}</td><th scope="row">{category.name}</th><td>{category.slug}</td>
                  <td className="category-actions">
                    <button type="button" className="admin-text-button" disabled={busy} onClick={() => showEdit(category)}>Sửa</button>
                    <button type="button" className="category-delete-button" disabled={busy} onClick={() => handleDelete(category)}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="category-count">{filtered.length} / {categories.length} danh mục. Danh mục có sản phẩm được bảo vệ trên server.</p>
      </section>
    </>
  );
}
