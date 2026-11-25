import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import { clearAuthSession, useAuthSession } from '../services/authSession.js';
import { deleteAdminReview, listAdminReviews, listReviewProducts, setAdminReviewVisibility } from '../services/adminReviewsApi.js';

const fieldClass = 'override:min-h-[42px] override:min-w-0 override:rounded-[7px] override:border override:border-[color:var(--color-line)] override:bg-white override:px-[12px] override:text-[13px]';
const buttonClass = 'override:inline-flex override:min-h-[40px] override:items-center override:justify-center override:gap-[6px] override:rounded-[7px] override:border override:border-[color:var(--color-line)] override:bg-white override:px-[12px] override:text-[13px] override:hover:bg-[color:var(--color-hero)] override:disabled:cursor-not-allowed override:disabled:opacity-50';
const date = value => new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const number = value => value == null ? '—' : value.toLocaleString('vi-VN', { maximumFractionDigits: 2 });

function ReviewDialog({ selection, pending, error, onClose, onDelete }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (!selection) return;
    const dialog = ref.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    dialog.querySelector('button')?.focus({ preventScroll: true });
    return () => {
      dialog.close(); document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [selection?.review.id]);
  if (!selection) return null;
  const { review, mode } = selection;
  return <dialog ref={ref} className="admin-review-dialog override:m-auto override:max-h-[85dvh] override:w-[min(640px,calc(100%_-_32px))] override:overflow-y-auto override:rounded-[14px] override:border override:border-[color:var(--color-line)] override:bg-white override:p-[24px] override:text-[color:var(--color-ink)] override:backdrop:bg-black/45"
    aria-labelledby="admin-review-dialog-title" onCancel={event => { event.preventDefault(); if (!pending) onClose(); }}
    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); if (!pending) onClose(); } }}>
    <div className="override:mb-[20px] override:flex override:items-start override:justify-between override:gap-[16px]">
      <h2 id="admin-review-dialog-title" className="override:text-[20px] override:font-bold">{mode === 'delete' ? 'Xóa đánh giá?' : 'Chi tiết đánh giá'}</h2>
      <button type="button" aria-label="Đóng" className={buttonClass} disabled={pending} onClick={onClose}>×</button>
    </div>
    <p className="override:font-semibold">{review.productName}</p>
    <p className="override:mt-[8px] override:text-[13px] override:text-slate-500">{review.userName} · {date(review.createdAt)}</p>
    <p className="override:my-[12px] override:font-semibold override:text-amber-700">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)} · {review.rating}/5</p>
    <p className="override:whitespace-pre-wrap override:break-words override:text-[14px] override:leading-[24px]">{review.comment || 'Khách hàng chỉ chấm sao, không có nhận xét.'}</p>
    <p className="override:mt-[20px] override:text-[13px] override:text-slate-500">Đơn hàng: {review.orderCode || `#${review.orderId}`} · {review.isVisible ? 'Đang hiển thị' : 'Đã ẩn'}</p>
    {mode === 'delete' && <p className="override:mt-[16px] override:text-[14px] override:text-red-700">Đánh giá sẽ được gỡ khỏi cửa hàng và danh sách quản trị.</p>}
    {error && <p role="alert" className="override:mt-[16px] override:text-red-700">{error}</p>}
    <div className="override:mt-[24px] override:flex override:justify-end override:gap-[12px]">
      <button type="button" className={buttonClass} disabled={pending} onClick={onClose}>{mode === 'delete' ? 'Hủy' : 'Đóng'}</button>
      {mode === 'delete' && <button type="button" className={`${buttonClass} admin-review-confirm-delete override:text-red-700`} disabled={pending} onClick={() => onDelete(review)}>{pending ? 'Đang xóa…' : 'Xóa đánh giá'}</button>}
    </div>
  </dialog>;
}

export default function AdminReviewsPage() {
  const token = useAuthSession()?.token;
  const [params, setParams] = useSearchParams();
  const productId = params.get('productId') || '';
  const keyword = params.get('keyword') || '';
  const rating = params.get('rating') || '';
  const isVisible = params.get('isVisible') || '';
  const page = Math.max(1, Math.min(2147483647, Number(params.get('page')) || 1));
  const [search, setSearch] = useState(keyword);
  const [productSearch, setProductSearch] = useState('');
  const [productKeyword, setProductKeyword] = useState('');
  const [productPage, setProductPage] = useState(1);
  const [products, setProducts] = useState(null);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [reload, setReload] = useState(0);
  const [pendingId, setPendingId] = useState(null);
  const [selection, setSelection] = useState(null);
  const mutation = useRef(null);
  const busy = pendingId !== null;

  useEffect(() => { document.title = 'Quản lý đánh giá | TECHSTORE Admin'; return () => { document.title = 'TECHSTORE'; mutation.current?.abort(); }; }, []);
  useEffect(() => { setSearch(keyword); }, [keyword]);
  useEffect(() => {
    const timer = setTimeout(() => { setProductKeyword(productSearch.trim()); setProductPage(1); }, 250);
    return () => clearTimeout(timer);
  }, [productSearch]);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setProductsLoading(true); setProductsError('');
    listReviewProducts(token, { keyword: productKeyword, page: productPage }, controller.signal)
      .then(data => { if (!controller.signal.aborted) { setProducts(data); if (data.page !== productPage) setProductPage(data.page); } })
      .catch(error => { if (!controller.signal.aborted) { if (error.status === 401) clearAuthSession(token); setProducts(null); setProductsError(error.message); } })
      .finally(() => { if (!controller.signal.aborted) setProductsLoading(false); });
    return () => controller.abort();
  }, [token, productKeyword, productPage, reload]);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setLoading(true); setListError(''); setResult(null);
    listAdminReviews(token, { productId, keyword, rating, isVisible, page }, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;
        setResult(data);
        if (data.page !== page) setParams(current => { const next = new URLSearchParams(current); next.set('page', String(data.page)); return next; }, { replace: true });
      })
      .catch(error => { if (!controller.signal.aborted) { if (error.status === 401) clearAuthSession(token); setListError(error.message); } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, productId, keyword, rating, isVisible, page, reload, setParams]);

  function filter(values) {
    if (busy) return;
    setParams(current => {
      const next = new URLSearchParams(current);
      next.delete('page');
      for (const [key, value] of Object.entries(values)) { if (value === '') next.delete(key); else next.set(key, String(value)); }
      return next;
    });
    setActionError(''); setNotice('');
  }
  async function moderate(review, action) {
    if (!token || mutation.current) return;
    const controller = new AbortController(); mutation.current = controller;
    setPendingId(review.id); setActionError(''); setNotice('');
    try {
      if (action === 'delete') await deleteAdminReview(token, review.id, controller.signal);
      else await setAdminReviewVisibility(token, review.id, !review.isVisible, controller.signal);
      if (controller.signal.aborted) return;
      setSelection(null); setNotice(action === 'delete' ? 'Đã xóa đánh giá.' : review.isVisible ? 'Đã ẩn đánh giá khỏi cửa hàng.' : 'Đã hiển thị đánh giá trên cửa hàng.');
      setReload(value => value + 1);
    } catch (error) { if (!controller.signal.aborted) { if (error.status === 401) clearAuthSession(token); setActionError(error.message); } }
    finally { if (!controller.signal.aborted) setPendingId(null); mutation.current = null; }
  }

  return <div className="admin-reviews-page override:min-w-0">
    <div className="override:flex override:flex-wrap override:items-start override:justify-between override:gap-[16px]">
      <div><h1 className="override:text-[26px] override:font-bold override:tracking-[-.6px] override:max-767:text-[23px]">QUẢN LÝ ĐÁNH GIÁ</h1>
        <p className="override:mt-[6px] override:text-[14px] override:leading-[22px] override:text-[color:var(--color-muted)]">Xem và kiểm duyệt đánh giá của khách hàng theo từng sản phẩm.</p></div>
      <button type="button" className={buttonClass} disabled={loading || busy} onClick={() => setReload(value => value + 1)}>Tải lại</button>
    </div>
    <div className="override:my-[24px] override:grid override:grid-cols-4 override:gap-[14px] override:max-1100:grid-cols-2" aria-busy={loading}>
      {[["Tổng đánh giá", result?.totalCount], ["Đang hiển thị", result?.visibleCount], ["Đã ẩn", result?.hiddenCount], ["Điểm trung bình", result?.averageRating]].map(([label, value]) =>
        <div key={label} className="override:rounded-[12px] override:border override:border-[color:var(--color-line)] override:bg-white override:p-[18px]">
          <p className="override:text-[12px] override:text-[color:var(--color-muted)]">{label}</p><p className="override:mt-[8px] override:text-[26px] override:font-bold">{number(value)}{label === 'Điểm trung bình' && value != null && <small className="override:ml-[4px] override:text-[13px] override:font-normal">/ 5</small>}</p>
        </div>)}
    </div>
    {notice && <p role="status" className="override:mb-[16px] override:rounded-[8px] override:bg-green-50 override:p-[12px] override:text-green-800">{notice}</p>}
    {actionError && !selection && <p role="alert" className="override:mb-[16px] override:text-red-700">{actionError}</p>}
    <div className="override:grid override:grid-cols-[240px_minmax(0,1fr)] override:items-start override:gap-[24px] override:max-1023:grid-cols-[minmax(0,1fr)]">
      <aside className="override:min-w-0 override:rounded-[12px] override:border override:border-[color:var(--color-line)] override:bg-white override:p-[16px]" aria-label="Đánh giá theo sản phẩm">
        <h2 className="override:font-bold">THEO SẢN PHẨM</h2>
        <input type="search" aria-label="Tìm sản phẩm để xem đánh giá" placeholder="Tìm sản phẩm…" maxLength={120} value={productSearch} disabled={busy}
          onChange={event => setProductSearch(event.target.value)} className={`${fieldClass} override:my-[14px] override:w-full`} />
        <button type="button" className={`${buttonClass} override:mb-[8px] override:w-full override:justify-start ${!productId ? 'override:bg-blue-50 override:text-blue-700' : ''}`} disabled={busy} aria-pressed={!productId} onClick={() => filter({ productId: '' })}>Tất cả sản phẩm</button>
        {productsError ? <div role="alert" className="override:text-[13px] override:text-red-700"><p>{productsError}</p><button className={buttonClass} onClick={() => setReload(value => value + 1)}>Thử lại</button></div>
          : productsLoading ? <p role="status" className="override:py-[16px] override:text-[13px]">Đang tải sản phẩm…</p>
            : <ul className="admin-review-products override:max-h-[480px] override:overflow-y-auto override:max-1023:max-h-[220px]">
              {products?.items.map(product => <li key={product.id}><button type="button" aria-pressed={productId === String(product.id)} disabled={busy}
                className={`override:mb-[6px] override:w-full override:rounded-[8px] override:p-[12px] override:text-left override:hover:bg-slate-50 ${productId === String(product.id) ? 'override:bg-blue-50 override:text-blue-700' : ''}`}
                onClick={() => filter({ productId: product.id })}>
                <span className="override:block override:break-words override:text-[13px] override:font-semibold">{product.name}</span>
                <span className="override:mt-[6px] override:block override:text-[11px] override:text-slate-500">{product.reviewCount} đánh giá · {product.averageRating == null ? 'Chưa có điểm' : `${number(product.averageRating)} ★`}{!product.isVisible ? ' · SP đã ẩn' : ''}</span>
              </button></li>)}
              {products?.items.length === 0 && <li className="override:p-[12px] override:text-[13px] override:text-slate-500">Không tìm thấy sản phẩm.</li>}
            </ul>}
        {products && products.totalPages > 1 && <div className="override:mt-[12px] override:flex override:items-center override:justify-between override:gap-[8px] override:text-[12px]">
          <button aria-label="Trang sản phẩm trước" className={buttonClass} disabled={productPage <= 1 || busy || productsLoading} onClick={() => setProductPage(value => value - 1)}>‹</button>
          <span>{products.page} / {products.totalPages}</span>
          <button aria-label="Trang sản phẩm sau" className={buttonClass} disabled={productPage >= products.totalPages || busy || productsLoading} onClick={() => setProductPage(value => value + 1)}>›</button>
        </div>}
      </aside>
      <section className="override:min-w-0 override:rounded-[12px] override:border override:border-[color:var(--color-line)] override:bg-white override:p-[20px] override:max-767:p-[16px]" aria-labelledby="admin-reviews-title" aria-busy={loading}>
        <div className="override:mb-[20px] override:flex override:flex-wrap override:items-start override:justify-between override:gap-[12px]">
          <div><h2 id="admin-reviews-title" className="override:break-words override:text-[17px] override:font-bold">{productId ? result?.selectedProduct?.name || `Sản phẩm #${productId}` : 'Tất cả đánh giá'}</h2>
            <p className="override:mt-[6px] override:text-[12px] override:text-slate-500">{productId ? 'Đánh giá của sản phẩm đang chọn' : 'Đánh giá trên toàn bộ cửa hàng'}</p></div>
          {productId && <button type="button" className={buttonClass} disabled={busy} onClick={() => filter({ productId: '' })}>Bỏ chọn sản phẩm</button>}
        </div>
        <form onSubmit={event => { event.preventDefault(); filter({ keyword: search.trim() }); }} role="search" className="override:mb-[20px] override:flex override:flex-wrap override:gap-[10px]">
          <input className={`${fieldClass} override:w-full`} aria-label="Tìm đánh giá" type="search" maxLength={120} value={search} disabled={busy} onChange={event => setSearch(event.target.value)} placeholder="Tìm nội dung, tên khách hàng, sản phẩm…" />
          <select aria-label="Lọc theo số sao" className={fieldClass} value={rating} disabled={busy} onChange={event => filter({ rating: event.target.value })}>
            <option value="">Tất cả số sao</option>{[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} sao</option>)}
          </select>
          <select aria-label="Lọc trạng thái đánh giá" className={fieldClass} value={isVisible} disabled={busy} onChange={event => filter({ isVisible: event.target.value })}>
            <option value="">Tất cả trạng thái</option><option value="true">Đang hiển thị</option><option value="false">Đã ẩn</option>
          </select>
          <button type="submit" className={`${buttonClass} override:text-blue-700`} disabled={busy}>Tìm kiếm</button>
          {(keyword || rating || isVisible) && <button type="button" className={buttonClass} disabled={busy} onClick={() => filter({ keyword: '', rating: '', isVisible: '' })}>Xóa bộ lọc</button>}
        </form>
        {listError ? <div role="alert" className="override:py-[30px] override:text-center"><p className="override:mb-[12px] override:text-red-700">{listError}</p><button className={buttonClass} onClick={() => setReload(value => value + 1)}>Thử lại</button></div>
          : loading ? <p role="status" className="override:py-[50px] override:text-center">Đang tải đánh giá…</p>
            : result?.items.length === 0 ? <p className="admin-reviews-empty override:py-[50px] override:text-center override:text-slate-500">Không có đánh giá phù hợp.</p>
              : <ul className="admin-review-list override:space-y-[14px]">{result?.items.map(review => <li key={review.id} className="admin-review-row override:rounded-[10px] override:border override:border-[color:var(--color-line)] override:p-[16px]" data-review-id={review.id}>
                <div className="override:flex override:flex-wrap override:items-center override:justify-between override:gap-[8px]">
                  <strong className="override:text-[14px]">{review.userName}</strong><span className={`override:rounded-full override:px-[10px] override:py-[4px] override:text-[11px] ${review.isVisible ? 'override:bg-green-50 override:text-green-800' : 'override:bg-slate-100 override:text-slate-600'}`}>{review.isVisible ? 'Đang hiển thị' : 'Đã ẩn'}</span>
                </div>
                <button type="button" className="override:mt-[8px] override:break-words override:text-left override:text-[12px] override:text-blue-700 override:hover:underline" disabled={busy} onClick={() => filter({ productId: review.productId })}>{review.productName}</button>
                <p className="override:my-[8px] override:text-amber-700" aria-label={`${review.rating} trên 5 sao`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</p>
                <p className="override:line-clamp-3 override:whitespace-pre-wrap override:break-words override:text-[13px] override:leading-[22px]">{review.comment || 'Khách hàng chỉ chấm sao, không có nhận xét.'}</p>
                <time className="override:mt-[10px] override:block override:text-[11px] override:text-slate-500" dateTime={review.createdAt}>{date(review.createdAt)}</time>
                <div className="override:mt-[12px] override:flex override:flex-wrap override:gap-[8px]">
                  <button className={`${buttonClass} admin-review-detail`} disabled={busy} onClick={() => { setActionError(''); setSelection({ review, mode: 'detail' }); }}>Xem chi tiết</button>
                  <button className={`${buttonClass} admin-review-visibility`} disabled={busy || loading} onClick={() => moderate(review, 'visibility')}><StoreIcon name={review.isVisible ? 'eye-off' : 'eye'} size={15} />{pendingId === review.id ? 'Đang lưu…' : review.isVisible ? 'Ẩn' : 'Hiện'}</button>
                  <button className={`${buttonClass} admin-review-delete override:text-red-700`} disabled={busy || loading} onClick={() => { setActionError(''); setSelection({ review, mode: 'delete' }); }}>Xóa</button>
                  <Link className={`${buttonClass} override:text-blue-700`} to={`/san-pham/${encodeURIComponent(review.productSlug)}`} target="_blank" rel="noreferrer">Xem sản phẩm ↗</Link>
                </div>
              </li>)}</ul>}
        {result && !loading && <div className="override:mt-[20px] override:flex override:flex-wrap override:items-center override:justify-between override:gap-[12px] override:text-[12px] override:text-slate-500">
          <p role="status">{result.totalCount ? (result.page - 1) * result.pageSize + 1 : 0}–{Math.min(result.page * result.pageSize, result.totalCount)} / {result.totalCount} đánh giá</p>
          <nav aria-label="Phân trang đánh giá" className="override:flex override:items-center override:gap-[8px]">
            <button className={buttonClass} aria-label="Trang đánh giá trước" disabled={result.page <= 1 || busy} onClick={() => filter({ page: result.page - 1 })}>‹</button>
            <span>{result.page} / {result.totalPages}</span>
            <button className={buttonClass} aria-label="Trang đánh giá sau" disabled={result.page >= result.totalPages || busy} onClick={() => filter({ page: result.page + 1 })}>›</button>
          </nav>
        </div>}
      </section>
    </div>
    <ReviewDialog selection={selection} pending={busy} error={actionError} onClose={() => { if (!busy) setSelection(null); }} onDelete={review => moderate(review, 'delete')} />
  </div>;
}
