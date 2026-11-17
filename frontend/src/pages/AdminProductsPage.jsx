import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuthSession, clearAuthSession } from '../services/authSession.js';
import { listAdminCategories } from '../services/adminCategoriesApi.js';
import {
  ProductApiError, listAdminProducts, createAdminProduct, updateAdminProduct,
  setAdminProductVisibility, deleteAdminProduct, uploadAdminProductImage,
} from '../services/adminProductsApi.js';
import './adminProducts.css';

const emptyProduct = {
  title: '', author: '', description: '', price: '', stock: '0',
  categoryId: '', isActive: true,
};
const formatMoney = (number) => new Intl.NumberFormat('vi-VN', {
  style: 'currency', currency: 'VND', maximumFractionDigits: 0,
}).format(Number(number) || 0);

export default function AdminProductsPage() {
  const session = useAuthSession();
  const token = session?.token;
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const fileRef = useRef(null);

  useEffect(() => {
    document.title = 'Quản lý sản phẩm | TECHSTORE Admin';
    return () => { document.title = 'TECHSTORE'; };
  }, []);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    const abort = new AbortController();
    setLoading(true);
    Promise.all([listAdminProducts(token, abort.signal), listAdminCategories(token, abort.signal)])
      .then(([items, categoryItems]) => {
        if (abort.signal.aborted) return;
        setProducts(Array.isArray(items) ? items : []);
        setCategories(Array.isArray(categoryItems) ? categoryItems : []);
        setError('');
      })
      .catch((cause) => {
        if (abort.signal.aborted) return;
        if (cause?.status === 401) clearAuthSession(token);
        setError(cause?.message || 'Không thể tải danh sách sản phẩm.');
      })
      .finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => abort.abort();
  }, [token, reload]);

  const filtered = useMemo(() => products.filter((p) =>
    `${p.title} ${p.author} ${p.categoryName ?? ''}`.toLowerCase()
      .includes(query.trim().toLowerCase())), [products, query]);

  function createForm() {
    setEditingId(null);
    setForm({ ...emptyProduct, categoryId: categories[0]?.id?.toString() || '' });
    setImage(null);
    if (fileRef.current) fileRef.current.value = '';
    setFormOpen(true);
    setError('');
    setNotice('');
  }

  function editForm(product) {
    setEditingId(product.id);
    setForm({
      title: product.title,
      author: product.author,
      description: product.description || '',
      categoryId: String(product.categoryId),
      price: String(product.price),
      stock: String(product.stock),
      isActive: product.isActive,
    });
    setImage(null);
    if (fileRef.current) fileRef.current.value = '';
    setFormOpen(true);
    setError('');
    setNotice('');
  }

  function checkFile(file) {
    if (!file) return null;
    if (!/\.(jpe?g|png)$/i.test(file.name)) return 'Chỉ chọn file JPG/PNG.';
    if (file.size > 2 * 1024 * 1024 || file.size === 0) return 'Ảnh phải nhỏ hơn hoặc bằng 2 MB.';
    return null;
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!token || busy) return;
    const price = Number(form.price);
    const stock = Number(form.stock);
    const categoryId = Number(form.categoryId);
    if (!form.title.trim() || form.title.trim().length > 200 ||
        !form.author.trim() || form.author.trim().length > 150) {
      setError('Tên sản phẩm và tác giả là bắt buộc (tối đa 200/150 ký tự).'); return;
    }
    if (!Number.isInteger(price) || price <= 0 || price > 999999999999 ||
        !Number.isInteger(stock) || stock < 0 || !Number.isInteger(categoryId) || categoryId <= 0) {
      setError('Kiểm tra lại giá (> 0), tồn kho (≥ 0) và danh mục.'); return;
    }
    const imageError = checkFile(image);
    if (imageError) { setError(imageError); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const payload = {
        title: form.title.trim(), author: form.author.trim(), description: form.description.trim() || null,
        categoryId, price, stock, isActive: form.isActive,
      };
      const saved = editingId === null
        ? await createAdminProduct(token, payload)
        : await updateAdminProduct(token, editingId, payload);
      let message = editingId === null ? 'Đã thêm sản phẩm.' : 'Đã cập nhật sản phẩm.';
      if (image) {
        try {
          await uploadAdminProductImage(token, saved.id, image);
          message += ' Đã tải ảnh.';
        } catch (cause) {
          message += ' Tuy nhiên chưa tải được ảnh, hãy chọn sửa và thử lại.';
          setError(cause?.message || 'Lỗi tải ảnh.');
        }
      }
      setNotice(message);
      setFormOpen(false); setEditingId(null); setImage(null);
      setReload((value) => value + 1);
    } catch (cause) {
      if (cause instanceof ProductApiError && cause.status === 401) clearAuthSession(token);
      setError(cause?.message || 'Không thể lưu sản phẩm.');
    } finally { setBusy(false); }
  }

  async function handleToggle(product) {
    if (!token || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await setAdminProductVisibility(token, product.id, !product.isActive);
      setNotice(`Đã ${product.isActive ? 'ẩn' : 'hiển thị'} sản phẩm "${product.title}".`);
      setReload((value) => value + 1);
    } catch (cause) {
      if (cause?.status === 401) clearAuthSession(token);
      setError(cause?.message || 'Không thể đổi trạng thái.');
    } finally { setBusy(false); }
  }

  async function handleDelete(product) {
    if (!token || busy || !window.confirm(`Xóa sản phẩm "${product.title}"? Sản phẩm có trong đơn hàng/giỏ hàng sẽ bị chặn xóa.`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await deleteAdminProduct(token, product.id);
      setNotice(`Đã xóa sản phẩm "${product.title}".`);
      setReload((value) => value + 1);
    } catch (cause) {
      if (cause?.status === 401) clearAuthSession(token);
      setError(cause?.message || 'Không thể xóa sản phẩm.');
    } finally { setBusy(false); }
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <h1>QUẢN LÝ SẢN PHẨM</h1>
          <p>TM-12 — Thêm, sửa, xóa, tải ảnh và ẩn/hiện sản phẩm.</p>
        </div>
        <button className="primary-button admin-list-button" type="button" onClick={createForm} disabled={busy || categories.length === 0}>
          + Thêm sản phẩm
        </button>
      </div>
      <p className="admin-preview-note">Danh sách lấy từ Backend API / SQL Server. Chỉ Admin được chỉnh sửa.</p>
      {error && <div className="product-alert product-error" role="alert">{error}</div>}
      {notice && <div className="product-alert product-success" role="status">{notice}</div>}

      {formOpen && (
        <section className="admin-orders-panel product-form-panel">
          <h2>{editingId === null ? 'Thêm sản phẩm' : `Sửa sản phẩm #${editingId}`}</h2>
          <form className="product-form" onSubmit={handleSave}>
            <label>Tên sản phẩm *
              <input required maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label>Tác giả *
              <input required maxLength={150} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            </label>
            <label>Danh mục *
              <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Chọn danh mục</option>
                {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </label>
            <div className="product-fields-row">
              <label>Giá (VNĐ) *
                <input type="number" required min="1" step="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </label>
              <label>Tồn kho *
                <input type="number" required min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              </label>
            </div>
            <label>Mô tả
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
            <label>Ảnh đại diện (JPG/PNG, ≤ 2 MB)
              <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={(e) => { const next = e.target.files?.[0] ?? null; setImage(next); setError(checkFile(next) || ''); }} />
            </label>
            <label className="product-check"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />Hiển thị sản phẩm</label>
            <div className="product-actions">
              <button type="submit" className="primary-button" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu sản phẩm'}</button>
              <button type="button" className="product-secondary" disabled={busy} onClick={() => setFormOpen(false)}>Hủy</button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-orders-panel product-list-panel">
        <div className="admin-table-toolbar">
          <h2>DANH SÁCH SẢN PHẨM</h2>
          <label className="admin-search product-search">
            <span className="sr-only">Tìm sản phẩm</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tên, tác giả, danh mục…" />
          </label>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-orders-table product-table">
            <thead><tr><th>Ảnh</th><th>Tên / tác giả</th><th>Danh mục</th><th>Giá</th><th>Tồn</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} className="admin-empty-state">Đang tải sản phẩm…</td></tr>
                : filtered.length === 0 ? <tr><td colSpan={7} className="admin-empty-state">{error ? 'Chưa tải được sản phẩm.' : 'Không có sản phẩm.'}</td></tr>
                  : filtered.map((product) => (
                    <tr key={product.id}>
                      <td>{product.imageUrl
                        ? <img className="product-thumb" src={product.imageUrl} alt="" loading="lazy" />
                        : <span className="product-no-image">Chưa có ảnh</span>}</td>
                      <td><strong>{product.title}</strong><div className="product-muted">{product.author}</div></td>
                      <td>{product.categoryName || product.categoryId}</td>
                      <td>{formatMoney(product.price)}</td>
                      <td>{product.stock}</td>
                      <td><span className={product.isActive ? 'product-active' : 'product-hidden'}>{product.isActive ? 'Đang bán' : 'Đã ẩn'}</span></td>
                      <td><div className="product-row-actions">
                        <button type="button" disabled={busy} onClick={() => editForm(product)}>Sửa / ảnh</button>
                        <button type="button" disabled={busy} onClick={() => handleToggle(product)}>{product.isActive ? 'Ẩn' : 'Hiện'}</button>
                        <button type="button" className="product-danger" disabled={busy} onClick={() => handleDelete(product)}>Xóa</button>
                      </div></td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
        <p className="product-count">{filtered.length} / {products.length} sản phẩm</p>
      </section>
    </>
  );
}
