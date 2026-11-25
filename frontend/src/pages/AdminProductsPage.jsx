import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthSession, clearAuthSession } from '../services/authSession.js';
import { listAdminCategories } from '../services/adminCategoriesApi.js';
import {
  ProductApiError, listAdminProducts, createAdminProduct, updateAdminProduct,
  setAdminProductVisibility, deleteAdminProduct, uploadAdminProductImage,
} from '../services/adminProductsApi.js';


const emptyProduct = {
  name: '', brand: '', description: '', price: '', stockQuantity: '0',
  categoryId: '', isVisible: true, salePrice: '', specifications: '', imagesUrl: '',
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
      imagesUrl: (product.imagesUrl ?? []).join('\n'),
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
    const imagesUrl = [...new Set(form.imagesUrl.split(/\r?\n/).map((path) => path.trim()).filter(Boolean))];
    if (imagesUrl.length > 3 || imagesUrl.some((path) => path.length > 500)) {
      setError('Nhập tối đa 3 đường dẫn ảnh phụ, mỗi đường dẫn tối đa 500 ký tự.'); return;
    }
    const imageError = checkFile(image);
    if (imageError) { setError(imageError); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const payload = {
        name: form.name.trim(), brand: form.brand.trim() || null, description: form.description.trim() || null,
        categoryId, price, salePrice, specifications, imagesUrl, stockQuantity: stock, isVisible: form.isVisible,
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
      <div className={`
admin-page-heading
  override:flex override:items-start override:justify-between override:[gap:20px] override:[&_h1]:text-[length:26px] override:[&_h1]:[line-height:36px]
  override:[&_h1]:[font-weight:700] override:[&_h1]:[--tw-tracking:-.6px] override:[&_h1]:tracking-[-.6px] override:[&_p]:mt-[3px] override:[&_p]:[line-height:22px]
  override:[&_p]:text-[color:var(--color-muted)] override:max-767:flex-wrap override:max-767:[gap:16px] override:max-767:[&_h1]:text-[length:23px]
  override:max-767:[&_h1]:[line-height:32px] override:max-767:[&_p]:text-[length:13px]
`}>
        <div>
          <h1>QUẢN LÝ SẢN PHẨM</h1>
          <p>TM-12 — Thêm, sửa, xóa, tải ảnh, tìm kiếm và phân trang sản phẩm.</p>
        </div>
        <button className={`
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
`} type="button" onClick={createForm} disabled={busy || categories.length === 0}>
          + Thêm sản phẩm
        </button>
      </div>
      <p className="admin-preview-note override:mt-[12px] override:text-[length:12px] override:text-[color:var(--color-muted)] override:[line-height:20px]">Danh sách lấy từ Backend API / SQL Server. Chỉ Admin được chỉnh sửa.</p>
      {listError && <div className={`
product-alert product-error
  override:text-[length:14px] override:text-[color:#991b1b] override:[padding:12px_16px_12px_16px] override:[margin:16px_0_16px_0] override:[border-radius:8px]
  override:[background:#fee2e2]
`} role="alert">{listError}</div>}
      {error && <div className={`
product-alert product-error
  override:text-[length:14px] override:text-[color:#991b1b] override:[padding:12px_16px_12px_16px] override:[margin:16px_0_16px_0] override:[border-radius:8px]
  override:[background:#fee2e2]
`} role="alert">{error}</div>}
      {notice && <div className={`
product-alert product-success
  override:text-[length:14px] override:text-[color:#166534] override:[padding:12px_16px_12px_16px] override:[margin:16px_0_16px_0] override:[border-radius:8px]
  override:[background:#dcfce7]
`} role="status">{notice}</div>}

      {formOpen && (
        <section className={`
admin-orders-panel product-form-panel
  override:mt-[22px] override:[scroll-margin-top:24px] override:[padding:20px] override:[border-radius:14px] override:[border:1px_solid_var(--color-line)]
  override:[background:white] override:max-767:mt-[22px] override:max-767:[padding:16px] override:[&_h2]:text-[length:18px] override:[&_h2]:mb-[20px]
  override:[&_h2]:[font-weight:700]
`}>
          <h2>{editingId === null ? 'Thêm sản phẩm' : `Sửa sản phẩm #${editingId}`}</h2>
          <form className={`
product-form
  override:grid override:max-w-[760px] override:[gap:15px] override:[&_label]:grid override:[&_label]:text-[length:13px] override:[&_label]:[font-weight:600]
  override:[&_label]:[gap:7px] override:[&_input:not([type=checkbox])]:min-h-[43px] override:[&_input:not([type=checkbox])]:w-full
  override:[&_input:not([type=checkbox])]:text-[color:#111827] override:[&_input:not([type=checkbox])]:[padding:10px_12px_10px_12px]
  override:[&_input:not([type=checkbox])]:[border-radius:7px] override:[&_input:not([type=checkbox])]:[border:1px_solid_var(--color-line,#d7dde9)]
  override:[&_input:not([type=checkbox])]:[background:white] override:[&_textarea]:min-h-[43px] override:[&_textarea]:w-full override:[&_textarea]:text-[color:#111827]
  override:[&_textarea]:[resize:vertical] override:[&_textarea]:[padding:10px_12px_10px_12px] override:[&_textarea]:[border-radius:7px]
  override:[&_textarea]:[border:1px_solid_var(--color-line,#d7dde9)] override:[&_textarea]:[background:white] override:[&_select]:min-h-[43px] override:[&_select]:w-full
  override:[&_select]:text-[color:#111827] override:[&_select]:[padding:10px_12px_10px_12px] override:[&_select]:[border-radius:7px]
  override:[&_select]:[border:1px_solid_var(--color-line,#d7dde9)] override:[&_select]:[background:white]
  override:[&_input:focus-visible]:[outline:2px_solid_var(--color-brand,#2563eb)] override:[&_input:focus-visible]:[outline-offset:2px]
  override:[&_select:focus-visible]:[outline:2px_solid_var(--color-brand,#2563eb)] override:[&_select:focus-visible]:[outline-offset:2px]
  override:[&_textarea:focus-visible]:[outline:2px_solid_var(--color-brand,#2563eb)] override:[&_textarea:focus-visible]:[outline-offset:2px]
`} onSubmit={handleSave}>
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
            <div className="product-fields-row override:grid override:grid-cols-[repeat(2,minmax(0,1fr))] override:[gap:16px] override:max-740:grid-cols-[1fr]">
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
            <label>Đường dẫn ảnh phụ (tối đa 3 ảnh)
              <textarea rows={3} value={form.imagesUrl}
                placeholder={'/images/products/anh-truoc.jpg\n/images/products/anh-sau.jpg'}
                onChange={(e) => setForm({ ...form, imagesUrl: e.target.value })} />
              <small>Mỗi dòng một đường dẫn ảnh phụ. Ảnh đại diện được lưu riêng.</small>
            </label>
            <label>Ảnh đại diện (JPG/PNG, ≤ 2 MB)
              <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={(e) => { const next = e.target.files?.[0] ?? null; setImage(next); setError(checkFile(next) || ''); }} />
            </label>
            <label className={`
product-check
  override:[.product-form_label&]:flex override:[.product-form_label&]:items-center override:[.product-form_label&]:[gap:8px] override:[&_input]:h-[16px]
  override:[&_input]:w-[16px]
`}><input type="checkbox" checked={form.isVisible} onChange={(e) => setForm({ ...form, isVisible: e.target.checked })} />Hiển thị sản phẩm</label>
            <div className="product-actions override:flex override:[gap:10px]">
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
`} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu sản phẩm'}</button>
              <button type="button" className="product-secondary override:[padding:10px_16px_10px_16px] override:[border-radius:7px] override:[border:1px_solid_var(--color-line,#d7dde9)] override:[background:white]" disabled={busy} onClick={() => setFormOpen(false)}>Hủy</button>
            </div>
          </form>
        </section>
      )}

      <section className={`
admin-orders-panel product-list-panel
  override:mt-[22px] override:[scroll-margin-top:24px] override:[padding:20px] override:[border-radius:14px] override:[border:1px_solid_var(--color-line)]
  override:[background:white] override:max-767:mt-[22px] override:max-767:[padding:16px] override:max-740:[padding:16px]
`}>
        <div className={`
admin-table-toolbar
  override:flex override:flex-wrap override:items-center override:mb-[18px] override:justify-between override:[gap:18px] override:[&_h2]:text-[length:17px]
  override:[&_h2]:[line-height:26px] override:[&_h2]:[font-weight:700] override:max-767:[gap:14px]
`}>
          <h2>DANH SÁCH SẢN PHẨM</h2>
          <div className="product-filters override:flex override:flex-wrap override:items-center override:[gap:10px] override:max-740:w-full">
            <label className={`
admin-search product-search
  override:flex override:h-[40px] override:w-[min(300px,_100%)] override:min-w-0 override:items-center override:text-[color:var(--color-muted)]
  override:[padding:0_12px_0_12px] override:[border-radius:7px] override:[border:1px_solid_var(--color-line)] override:[gap:8px] override:[background:var(--color-surface)]
  override:[&:focus-within]:[outline:2px_solid_var(--color-brand)] override:[&:focus-within]:[outline-offset:2px] override:[&_input]:h-full override:[&_input]:w-full
  override:[&_input]:min-w-0 override:[&_input]:text-[length:12px] override:[&_input]:text-[color:var(--color-ink)] override:[&_input]:[outline:none]
  override:[&_input::placeholder]:text-[color:var(--color-muted)] override:[&_input::placeholder]:opacity-[1] override:max-767:h-[44px] override:max-767:w-[min(300px,_100%)]
  override:max-740:w-full override:[.admin-users-search_&]:w-[270px] override:max-767:[.admin-users-search_&]:h-[44px] override:max-767:[.admin-users-search_&]:w-full
`}>
              <span className="sr-only">Tìm theo tên sản phẩm</span>
              <input type="search" maxLength={200} value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Tìm theo tên sản phẩm…" />
            </label>
            <label className={`
product-category-filter
  override:[&_select]:min-h-[40px] override:[&_select]:max-w-full override:[&_select]:text-[color:#111827] override:[&_select]:[padding:8px_12px_8px_12px]
  override:[&_select]:[border-radius:7px] override:[&_select]:[border:1px_solid_var(--color-line,#d7dde9)] override:[&_select]:[background:white] override:max-740:w-full
  override:max-740:[&_select]:w-full
`}>
              <span className="sr-only">Lọc theo danh mục</span>
              <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}>
                <option value="">Tất cả danh mục</option>
                {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="admin-table-scroll override:[overflow-x:auto] override:[border-radius:7px]">
          <table className={`
admin-orders-table product-table
  override:w-full override:min-w-[990px] override:[border-collapse:collapse] override:text-left override:text-[length:12px] override:whitespace-nowrap
  override:[&_thead]:text-[length:10px] override:[&_thead]:text-[color:#5c7090] override:[&_thead]:[background:var(--color-surface)] override:[&_thead_th]:h-[45px]
  override:[&_thead_th]:[font-weight:600] override:[&_th]:align-middle override:[&_th]:[padding:14px] override:[&_td]:align-middle override:[&_td]:[padding:14px]
  override:[&_tbody_tr]:h-[70px] override:[&_tbody_tr]:[border-bottom-width:1px] override:[&_tbody_tr]:[border-bottom-style:solid]
  override:[&_tbody_tr]:[border-bottom-color:var(--color-line)] override:[&_tbody_th]:[font-weight:500]
`}>
            <thead><tr><th>Ảnh</th><th>Tên / thương hiệu</th><th>Danh mục</th><th>Giá</th><th>Tồn</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} className="admin-empty-state override:h-[180px] override:text-center override:text-[color:var(--color-muted)]">Đang tải sản phẩm…</td></tr>
                : products.length === 0 ? <tr><td colSpan={7} className="admin-empty-state override:h-[180px] override:text-center override:text-[color:var(--color-muted)]">{listError ? 'Chưa tải được sản phẩm.' : 'Không có sản phẩm.'}</td></tr>
                  : products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.imagePath
                        ? <img className="product-thumb override:block override:h-[56px] override:w-[48px] override:object-cover override:[border-radius:5px] override:[background:#f4f5f8]" src={product.imagePath} alt="" loading="lazy" />
                        : <span className="product-no-image override:text-[length:12px] override:text-[color:var(--color-muted,#64748b)]">Chưa có ảnh</span>}</td>
                      <td><strong>{product.name}</strong><div className="product-muted override:text-[length:12px] override:text-[color:var(--color-muted,#64748b)]">{product.brand}</div></td>
                      <td>{product.categoryName || product.categoryId}</td>
                      <td>{formatMoney(product.price)}{product.salePrice != null && <div className="product-muted override:text-[length:12px] override:text-[color:var(--color-muted,#64748b)]">KM: {formatMoney(product.salePrice)}</div>}</td>
                      <td>{product.stockQuantity}</td>
                      <td><span className={(product.isVisible ? 'product-active' : 'product-hidden' || '') + " override:[&:where(.product-active)]:[font-weight:600] override:[&:where(.product-active)]:text-[color:#166534] override:[&:where(.product-hidden)]:[font-weight:600] override:[&:where(.product-hidden)]:text-[color:#6b7280]"}>{product.isVisible ? 'Đang bán' : 'Đã ẩn'}</span></td>
                      <td><div className={`
product-row-actions
  override:flex override:flex-wrap override:[gap:10px] override:[&_button]:text-[length:12px] override:[&_button]:text-[color:#1d4ed8]
  override:[&_button:hover]:[text-decoration-line:underline] override:[&_button:hover]:[text-decoration-style:solid]
  override:[&_button:hover]:[text-decoration-color:currentColor] override:[&_button:hover]:[text-decoration-thickness:auto] override:[&_button:disabled]:[cursor:not-allowed]
  override:[&_button:disabled]:opacity-[.45]
`}>
                        <button type="button" disabled={busy} onClick={() => editForm(product)}>Sửa / ảnh</button>
                        <Link className="override:text-[12px] override:text-blue-700 override:hover:underline" to={`/admin/danh-gia?productId=${product.id}`}>Đánh giá</Link>
                        <button type="button" disabled={busy} onClick={() => handleToggle(product)}>{product.isVisible ? 'Ẩn' : 'Hiện'}</button>
                        <button type="button" className="product-danger override:[.product-row-actions_&]:text-[color:#b91c1c]" disabled={busy} onClick={() => handleDelete(product)}>Xóa</button>
                      </div></td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
        <div className={`
product-pagination
  override:flex override:flex-wrap override:items-center override:mt-[18px] override:justify-between override:pt-[14px] override:[border-top-width:1px]
  override:[border-top-style:solid] override:[border-top-color:var(--color-line,#d7dde9)] override:[gap:12px]
`}>
          <p className={`
product-count
  override:text-[length:12px] override:text-[color:var(--color-muted,#64748b)] override:mt-[18px] override:pt-[14px] override:[border-top-width:1px]
  override:[border-top-style:solid] override:[border-top-color:var(--color-line,#d7dde9)] override:[.product-pagination_&]:[padding:0]
  override:[.product-pagination_&]:[margin:0px] override:[.product-pagination_&]:[border:0_none_currentColor]
`} aria-live="polite">
            {loading || listError ? '—' : pageInfo.totalCount === 0 ? '0 sản phẩm'
              : `${(pageInfo.page - 1) * pageSize + 1}–${(pageInfo.page - 1) * pageSize + products.length} / ${pageInfo.totalCount} sản phẩm`}
          </p>
          <nav className={`
product-page-controls
  override:flex override:items-center override:text-[length:13px] override:[gap:10px] override:[&_button:disabled]:[cursor:not-allowed]
  override:[&_button:disabled]:opacity-[.45]
`} aria-label="Phân trang sản phẩm">
            <button type="button" className="product-secondary override:[padding:10px_16px_10px_16px] override:[border-radius:7px] override:[border:1px_solid_var(--color-line,#d7dde9)] override:[background:white]" disabled={loading || !!listError || pageInfo.page <= 1}
              onClick={() => setPage(pageInfo.page - 1)}>Trước</button>
            <span>Trang {pageInfo.page}/{pageInfo.totalPages}</span>
            <button type="button" className="product-secondary override:[padding:10px_16px_10px_16px] override:[border-radius:7px] override:[border:1px_solid_var(--color-line,#d7dde9)] override:[background:white]" disabled={loading || !!listError || pageInfo.page >= pageInfo.totalPages}
              onClick={() => setPage(pageInfo.page + 1)}>Sau</button>
          </nav>
        </div>
      </section>
    </>
  );
}
