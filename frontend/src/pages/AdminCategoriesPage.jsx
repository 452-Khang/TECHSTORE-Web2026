import { useEffect, useMemo, useState } from 'react';
import { useAuthSession } from '../services/authSession.js';
import {
  CategoryApiError, createAdminCategory, deleteAdminCategory,
  listAdminCategories, updateAdminCategory,
} from '../services/adminCategoriesApi.js';
import './admin.css';

const blankForm = { name: '', slug: '' };

export default function AdminCategoriesPage() {
  const session = useAuthSession();
  const token = session?.token;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [showForm, setShowForm] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    document.title = 'Quản lý danh mục | TECHSTORE Admin';
    return () => { document.title = 'TECHSTORE'; };
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    listAdminCategories(token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setItems(Array.isArray(data) ? data : []);
          setError('');
          setLoading(false);
        }
      })
      .catch((reason) => {
        if (!controller.signal.aborted) {
          setError(reason instanceof CategoryApiError ? reason.message : 'Không thể tải danh mục.');
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [token, refresh]);

  const filtered = useMemo(() => {
    const keyword = search.toLocaleLowerCase('vi').trim();
    return keyword ? items.filter((item) =>
      item.name.toLocaleLowerCase('vi').includes(keyword) || item.slug.includes(keyword)) : items;
  }, [items, search]);

  function openCreate() {
    setEditingId(null);
    setForm(blankForm);
    setError('');
    setNotice('');
    setShowForm(true);
  }

  function openEdit(category) {
    setEditingId(category.id);
    setForm({ name: category.name, slug: category.slug });
    setError('');
    setNotice('');
    setShowForm(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    if (busy) return;
    const name = form.name.trim();
    const slug = form.slug.trim();
    if (!name || name.length > 100 || slug.length > 120) {
      setError('Tên cần 1–100 ký tự và slug không quá 120 ký tự.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const payload = { name, slug: slug || null };
      if (editingId === null) await createAdminCategory(token, payload);
      else await updateAdminCategory(token, editingId, payload);
      setShowForm(false);
      setNotice(editingId === null ? 'Đã thêm danh mục.' : 'Đã cập nhật danh mục.');
      setRefresh((count) => count + 1);
    } catch (reason) {
      setError(reason instanceof CategoryApiError ? reason.message : 'Lưu danh mục thất bại.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(category) {
    if (busy || !window.confirm(`Xóa danh mục "${category.name}"? Danh mục có sản phẩm sẽ không thể xóa.`)) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await deleteAdminCategory(token, category.id);
      setNotice(`Đã xóa danh mục "${category.name}".`);
      setRefresh((count) => count + 1);
    } catch (reason) {
      setError(reason instanceof CategoryApiError ? reason.message : 'Xóa danh mục thất bại.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-category-page">
      <div className="admin-page-heading">
        <div>
          <h1>QUẢN LÝ DANH MỤC</h1>
          <p>Thêm, sửa và xóa danh mục sản phẩm của TECHSTORE</p>
        </div>
        <button type="button" className="primary-button admin-list-button" onClick={openCreate} disabled={busy}>
          + Thêm danh mục
        </button>
      </div>

      <p className="admin-preview-note">TM-11 · Dữ liệu được lấy trực tiếp từ BackendApi và SQL Server.</p>
      {error && <p className="admin-category-alert" role="alert">{error}</p>}
      {notice && <p className="admin-category-success" role="status">{notice}</p>}

      {showForm && (
        <section className="admin-category-form-panel" aria-labelledby="category-form-title">
          <h2 id="category-form-title">{editingId === null ? 'Thêm danh mục' : 'Sửa danh mục'}</h2>
          <form onSubmit={handleSave}>
            <label htmlFor="category-name">Tên danh mục <span aria-hidden="true">*</span></label>
            <input id="category-name" autoFocus required maxLength={100}
              value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Ví dụ: Laptop" />
            <label htmlFor="category-slug">Slug (không bắt buộc)</label>
            <input id="category-slug" maxLength={120}
              value={form.slug} onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
              placeholder="Để trống để tự tạo từ tên" />
            <p className="admin-preview-note">Slug chỉ gồm chữ thường a–z, số 0–9 và dấu gạch ngang. Để trống để tự sinh.</p>
            <div className="admin-category-actions">
              <button className="primary-button" type="submit" disabled={busy}>
                {busy ? 'Đang lưu…' : editingId === null ? 'Thêm danh mục' : 'Lưu thay đổi'}
              </button>
              <button type="button" className="admin-category-secondary" disabled={busy} onClick={() => { setShowForm(false); setError(''); }}>
                Hủy
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-orders-panel" aria-labelledby="category-list-title">
        <div className="admin-table-toolbar">
          <h2 id="category-list-title">DANH SÁCH DANH MỤC</h2>
          <label className="admin-category-search">
            <span className="sr-only">Tìm danh mục</span>
            <input type="search" placeholder="Tìm theo tên hoặc slug…" value={search}
              onChange={(event) => setSearch(event.target.value)} />
          </label>
        </div>
        <div className="admin-table-scroll" role="region" aria-label="Danh sách danh mục" tabIndex={0}>
          <table className="admin-orders-table admin-category-table">
            <thead><tr><th>ID</th><th>Tên danh mục</th><th>Slug</th><th>Thao tác</th></tr></thead>
            <tbody>
              {filtered.map((category) => (
                <tr key={category.id}>
                  <td>{category.id}</td>
                  <th scope="row">{category.name}</th>
                  <td>{category.slug}</td>
                  <td>
                    <div className="admin-category-row-actions">
                      <button type="button" className="admin-text-button" disabled={busy} onClick={() => openEdit(category)}>Sửa</button>
                      <button type="button" className="admin-category-danger" disabled={busy} onClick={() => handleDelete(category)}>Xóa</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={4} className="admin-empty-state">
                {loading ? 'Đang tải danh mục…' : 'Không có danh mục phù hợp.'}
              </td></tr>}
            </tbody>
          </table>
        </div>
        <p className="admin-preview-note">{filtered.length} / {items.length} danh mục. Danh mục đang có sản phẩm sẽ bị chặn xóa trên server.</p>
      </section>
    </div>
  );
}
