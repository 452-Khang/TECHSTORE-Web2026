import { useEffect, useRef, useState } from 'react';
import { useAuthSession, clearAuthSession } from '../services/authSession.js';
import { listAdminCategories } from '../services/adminCategoriesApi.js';
import {
  ProductApiError, listAdminProducts, createAdminProduct, updateAdminProduct,
  setAdminProductVisibility, deleteAdminProduct, uploadAdminProductImage,
} from '../services/adminProductsApi.js';
import './adminProducts.css';

const emptyProduct = {
  name: '', brand: '', description: '', price: '', stockQuantity: '0',
  categoryId: '', isVisible: true, salePrice: '', specifications: '',
};
const formatMoney = (number) => new Intl.NumberFormat('vi-VN', {
  style: 'currency', currency: 'VND', maximumFractionDigits: 2,
}).format(Number(number) || 0);

export default function AdminProductsPage() {
  const session = useAuthSession();
  const token = session?.token;
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [pageInfo, setPageInfo] = useState({ totalCount: 0, page: 1, totalPages: 1 });
  const [listError, setListError] = useState('');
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
    setListError('');
    Promise.all([
      listAdminProducts(token, { keyword: query, categoryId: categoryFilter, page, pageSize }, abort.signal),
      listAdminCategories(token, abort.signal),
    ])
      .then(([result, categoryItems]) => {
        if (abort.signal.aborted) return;
        setProducts(result.items);
        setPageInfo(result);
        setCategories(Array.isArray(categoryItems) ? categoryItems : []);
      })
      .catch((cause) => {
        if (abort.signal.aborted) return;
        if (cause?.status === 401) clearAuthSession(token);
        setProducts([]);
        setPageInfo({ totalCount: 0, page: 1, totalPages: 1 });
        setListError(cause?.message || 'Không thể tải danh sách sản phẩm.');
      })
      .finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => abort.abort();
  }, [token, reload, query, categoryFilter, page, pageSize]);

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
      name: product.name,
      brand: product.brand || '',
      description: product.description || '',
      categoryId: String(product.categoryId),
      price: String(product.price),
      salePrice: product.salePrice == null ? '' : String(product.salePrice),
      specifications: product.specifications == null ? '' : JSON.stringify(product.specifications, null, 2),
      stockQuantity: String(product.stockQuantity),
      isVisible: product.isVisible,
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
    const stock = Number(form.stockQuantity);
    const categoryId = Number(form.categoryId);
    const salePrice = form.salePrice.trim() === '' ? null : Number(form.salePrice);
    const validMoney = (text, amount) => /^\d+(?:\.\d{1,2})?$/.test(text.trim()) &&
      Number.isFinite(amount) && amount >= 0 && amount <= 9999999999.99;
    if (!form.name.trim() || form.name.trim().length > 200 || form.brand.trim().length > 100) {
      setError('Tên bắt buộc (tối đa 200 ký tự); thương hiệu tối đa 100 ký tự.'); return;
    }
    if (!validMoney(form.price, price) || price <= 0 ||
      !/^\d+$/.test(form.stockQuantity.trim()) || !Number.isInteger(stock) || stock < 0 || stock > 4294967295 ||
      !Number.isSafeInteger(categoryId) || categoryId <= 0) {
      setError('Kiểm tra giá (> 0, tối đa 2 số lẻ), tồn kho (0–4294967295) và danh mục.'); return;
    }
    if (salePrice !== null && (!validMoney(form.salePrice, salePrice) || salePrice >= price)) {
      setError('Giá khuyến mãi phải từ 0 đến dưới giá gốc.'); return;
    }
    let specifications = null;
    if (form.specifications.trim()) {
      try {
        specifications = JSON.parse(form.specifications);
        if (!specifications || typeof specifications !== 'object' || Array.isArray(specifications)) throw new Error();
      } catch {
        setError('Thông số kỹ thuật phải là một đối tượng JSON hợp lệ.'); return;
      }
    }
    const imageError = checkFile(image);
    if (imageError) { setError(imageError); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const payload = {
        name: form.name.trim(), brand: form.brand.trim() || null, description: form.description.trim() || null,
        categoryId, price, salePrice, specifications, stockQuantity: stock, isVisible: form.isVisible,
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
      await setAdminProductVisibility(token, product.id, !product.isVisible);
      setNotice(`Đã ${product.isVisible ? 'ẩn' : 'hiển thị'} sản phẩm "${product.name}".`);
      setReload((value) => value + 1);
    } catch (cause) {
      if (cause?.status === 401) clearAuthSession(token);
      setError(cause?.message || 'Không thể đổi trạng thái.');
    } finally { setBusy(false); }
  }

  async function handleDelete(product) {
    if (!token || busy || !window.confirm(`Xóa sản phẩm "${product.name}"? Sản phẩm có trong đơn hàng/giỏ hàng sẽ bị chặn xóa.`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await deleteAdminProduct(token, product.id);
      setNotice(`Đã xóa sản phẩm "${product.name}".`);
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
          <p>TM-12 — Thêm, sửa, xóa, tải ảnh, tìm kiếm và phân trang sản phẩm.</p>
        </div>
        <button className="primary-button admin-list-button" type="button" onClick={createForm} disabled={busy || categories.length === 0}>
          + Thêm sản phẩm
        </button>
      </div>
      <p className="admin-preview-note">Danh sách lấy từ Backend API / SQL Server. Chỉ Admin được chỉnh sửa.</p>
      {listError && <div className="product-alert product-error" role="alert">{listError}</div>}
      {error && <div className="product-alert product-error" role="alert">{error}</div>}
      {notice && <div className="product-alert product-success" role="status">{notice}</div>}

      {formOpen && (
        <section className="admin-orders-panel product-form-panel">
          <h2>{editingId === null ? 'Thêm sản phẩm' : `Sửa sản phẩm #${editingId}`}</h2>
          <form className="product-form" onSubmit={handleSave}>
            <label>Tên sản phẩm *
              <input required maxLength={200} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>Thương hiệu
              <input maxLength={100} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            </label>
            <label>Danh mục *
              <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Chọn danh mục</option>
                {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </label>
            <div className="product-fields-row">
              <label>Giá (VNĐ) *
                <input type="number" required min="0.01" max="9999999999.99" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </label>
              <label>Tồn kho *
                <input type="number" required min="0" max="4294967295" step="1" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} />
              </label>
            </div>
            <label>Giá khuyến mãi (VNĐ)
              <input type="number" min="0" step="0.01" max="9999999999.99" value={form.salePrice}
                onChange={(e) => setForm({ ...form, salePrice: e.target.value })} />
            </label>
            <label>Thông số kỹ thuật (JSON)
              <textarea rows={4} value={form.specifications} placeholder={'{"ram":"16GB"}'}
                onChange={(e) => setForm({ ...form, specifications: e.target.value })} />
            </label>
            <label>Mô tả
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
            <label>Ảnh đại diện (JPG/PNG, ≤ 2 MB)
              <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={(e) => { const next = e.target.files?.[0] ?? null; setImage(next); setError(checkFile(next) || ''); }} />
            </label>
            <label className="product-check"><input type="checkbox" checked={form.isVisible} onChange={(e) => setForm({ ...form, isVisible: e.target.checked })} />Hiển thị sản phẩm</label>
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
          <div className="product-filters">
            <label className="admin-search product-search">
              <span className="sr-only">Tìm theo tên sản phẩm</span>
              <input type="search" maxLength={200} value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Tìm theo tên sản phẩm…" />
            </label>
            <label className="product-category-filter">
              <span className="sr-only">Lọc theo danh mục</span>
              <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}>
                <option value="">Tất cả danh mục</option>
                {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-orders-table product-table">
            <thead><tr><th>Ảnh</th><th>Tên / thương hiệu</th><th>Danh mục</th><th>Giá</th><th>Tồn</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} className="admin-empty-state">Đang tải sản phẩm…</td></tr>
                : products.length === 0 ? <tr><td colSpan={7} className="admin-empty-state">{listError ? 'Chưa tải được sản phẩm.' : 'Không có sản phẩm.'}</td></tr>
                  : products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.imagePath
                        ? <img className="product-thumb" src={product.imagePath} alt="" loading="lazy" />
                        : <span className="product-no-image">Chưa có ảnh</span>}</td>
                      <td><strong>{product.name}</strong><div className="product-muted">{product.brand}</div></td>
                      <td>{product.categoryName || product.categoryId}</td>
                      <td>{formatMoney(product.price)}{product.salePrice != null && <div className="product-muted">KM: {formatMoney(product.salePrice)}</div>}</td>
                      <td>{product.stockQuantity}</td>
                      <td><span className={product.isVisible ? 'product-active' : 'product-hidden'}>{product.isVisible ? 'Đang bán' : 'Đã ẩn'}</span></td>
                      <td><div className="product-row-actions">
                        <button type="button" disabled={busy} onClick={() => editForm(product)}>Sửa / ảnh</button>
                        <button type="button" disabled={busy} onClick={() => handleToggle(product)}>{product.isVisible ? 'Ẩn' : 'Hiện'}</button>
                        <button type="button" className="product-danger" disabled={busy} onClick={() => handleDelete(product)}>Xóa</button>
                      </div></td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
        <div className="product-pagination">
          <p className="product-count" aria-live="polite">
            {loading || listError ? '—' : pageInfo.totalCount === 0 ? '0 sản phẩm'
              : `${(pageInfo.page - 1) * pageSize + 1}–${(pageInfo.page - 1) * pageSize + products.length} / ${pageInfo.totalCount} sản phẩm`}
          </p>
          <nav className="product-page-controls" aria-label="Phân trang sản phẩm">
            <button type="button" className="product-secondary" disabled={loading || !!listError || pageInfo.page <= 1}
              onClick={() => setPage(pageInfo.page - 1)}>Trước</button>
            <span>Trang {pageInfo.page}/{pageInfo.totalPages}</span>
            <button type="button" className="product-secondary" disabled={loading || !!listError || pageInfo.page >= pageInfo.totalPages}
              onClick={() => setPage(pageInfo.page + 1)}>Sau</button>
          </nav>
        </div>
      </section>
    </>
  );
}
