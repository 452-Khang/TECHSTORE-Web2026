import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import { clearAuthSession, useAuthSession } from '../services/authSession.js';
import { couponPayload, createAdminCoupon, deleteAdminCoupon, listAdminCoupons, updateAdminCoupon } from '../services/adminCouponsApi.js';
import { couponFormPayload, couponStatus, couponStatuses, newCouponForm, validateCouponForm } from '../services/adminCouponForm.js';
import { money } from '../services/cartPresentation.js';
import '../styles/admin-coupons.css';

const pageSize = 10;
const dateText = value => new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const searchText = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

function CouponDialog({ title, pending, onClose, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    (dialog.querySelector('input') || dialog.querySelector('button'))?.focus({ preventScroll: true });
    return () => {
      dialog.close(); document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={ref} className="ac-dialog" aria-labelledby="ac-dialog-title"
    onCancel={event => { event.preventDefault(); if (!pending) onClose(); }}
    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); if (!pending) onClose(); } }}>
    <div className="ac-dialog-heading"><div><span className="ac-eyebrow">PHIẾU GIẢM GIÁ</span><h2 id="ac-dialog-title">{title}</h2></div>
      <button type="button" className="ac-icon-button" aria-label="Đóng hộp thoại" disabled={pending} onClick={onClose}><StoreIcon name="close" size={22} /></button></div>
    {children}
  </dialog>;
}

function CouponEditor({ coupon, pending, error, serverErrors, onClose, onSave, onChange }) {
  const [values, setValues] = useState(() => newCouponForm(coupon));
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);
  const alertRef = useRef(null);
  const visibleErrors = { ...errors, ...serverErrors };
  useEffect(() => {
    if (!error) return;
    const first = Object.keys(serverErrors)[0];
    if (first) formRef.current?.elements.namedItem(first)?.focus();
    else alertRef.current?.focus();
  }, [error, serverErrors]);
  function change(name, value) {
    setValues(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: '' }));
    onChange();
  }
  function field(name, label, attributes = {}) {
    return <label className="ac-field" htmlFor={`ac-${name}`}><span>{label}</span>
      <input id={`ac-${name}`} name={name} value={values[name]} onChange={event => change(name, event.target.value)}
        aria-invalid={Boolean(visibleErrors[name])} aria-describedby={visibleErrors[name] ? `ac-error-${name}` : undefined} {...attributes} />
      {visibleErrors[name] && <small className="ac-field-error" id={`ac-error-${name}`}>{visibleErrors[name]}</small>}
    </label>;
  }
  function submit(event) {
    event.preventDefault();
    if (pending) return;
    const invalid = validateCouponForm(values);
    setErrors(invalid);
    if (Object.keys(invalid).length) { formRef.current.elements.namedItem(Object.keys(invalid)[0])?.focus(); return; }
    onSave(couponFormPayload(values, coupon));
  }
  return <CouponDialog title={coupon ? 'Chỉnh sửa phiếu giảm giá' : 'Tạo phiếu giảm giá'} pending={pending} onClose={onClose}>
    <form ref={formRef} className="ac-editor" onSubmit={submit} noValidate aria-busy={pending}>
      <fieldset disabled={pending}>
        <div className="ac-form-section">
          <h3>Thông tin phiếu</h3>
          {field('code', 'Mã giảm giá *', { maxLength: 40, required: true, autoComplete: 'off', placeholder: 'Ví dụ: TECH50K', className: 'ac-code-input' })}
          <label className="ac-field" htmlFor="ac-description"><span>Mô tả</span><textarea id="ac-description" name="description" rows={2} maxLength={255}
            value={values.description} onChange={event => change('description', event.target.value)} placeholder="Mô tả ngắn về chương trình ưu đãi"
            aria-invalid={Boolean(visibleErrors.description)} aria-describedby={visibleErrors.description ? 'ac-error-description' : undefined} />
            {visibleErrors.description && <small className="ac-field-error" id="ac-error-description">{visibleErrors.description}</small>}</label>
        </div>
        <div className="ac-form-section">
          <h3>Mức giảm và điều kiện</h3>
          <div className="ac-form-grid">
            <label className="ac-field" htmlFor="ac-discountType"><span>Loại giảm giá *</span><select id="ac-discountType" name="discountType" value={values.discountType}
              onChange={event => change('discountType', event.target.value)}><option value="percent">Theo phần trăm (%)</option><option value="fixed">Số tiền cố định (đ)</option></select></label>
            {field('discountValue', values.discountType === 'percent' ? 'Mức giảm (%) *' : 'Mức giảm (đ) *', { type: 'number', min: 1, max: values.discountType === 'percent' ? 100 : 2147483647, step: 1, required: true, placeholder: values.discountType === 'percent' ? '10' : '50000' })}
            {field('minOrderAmount', 'Đơn hàng tối thiểu (đ) *', { type: 'number', min: 0, max: 999999999999, step: 1, required: true })}
            {field('maxDiscountAmount', 'Giảm tối đa (đ)', { type: 'number', min: 0, max: 999999999999, step: 1, placeholder: 'Không giới hạn' })}
          </div>
          <p className="ac-field-hint">Để trống mức giảm tối đa nếu không giới hạn. Số tiền giảm thực tế không vượt quá giá trị đơn hàng.</p>
        </div>
        <div className="ac-form-section">
          <h3>Thời gian và sử dụng</h3>
          <div className="ac-form-grid">
            {field('startsAt', 'Bắt đầu *', { type: 'datetime-local', step: 1, required: true, min: '0001-01-01T00:00:00', max: '9999-12-31T23:59:59' })}
            {field('expiresAt', 'Kết thúc *', { type: 'datetime-local', step: 1, required: true, min: '0001-01-01T00:00:00', max: '9999-12-31T23:59:59' })}
          </div>
          <p className="ac-field-hint">Ngày giờ theo múi giờ của bạn ({Intl.DateTimeFormat().resolvedOptions().timeZone}).</p>
          {field('usageLimit', 'Giới hạn lượt sử dụng', { type: 'number', min: 1, max: 2147483647, step: 1, placeholder: 'Không giới hạn' })}
          <label className="ac-checkbox"><input type="checkbox" id="ac-isActive" name="isActive" checked={values.isActive} onChange={event => change('isActive', event.target.checked)} />
            <span><strong>Bật áp dụng phiếu</strong><small>Khách hàng có thể dùng phiếu khi đủ điều kiện và trong thời gian hiệu lực.</small></span></label>
        </div>
      </fieldset>
      {error && <p className="ac-message ac-error" role="alert" ref={alertRef} tabIndex={-1}>{error}</p>}
      <div className="ac-dialog-actions"><button type="button" className="ac-button" disabled={pending} onClick={onClose}>Hủy</button>
        <button type="submit" className="ac-button ac-primary ac-save" disabled={pending}>{pending ? 'Đang lưu…' : coupon ? 'Lưu thay đổi' : 'Tạo phiếu'}</button></div>
    </form>
  </CouponDialog>;
}

export default function AdminCouponsPage() {
  const token = useAuthSession()?.token;
  const [params, setParams] = useSearchParams();
  const keyword = params.get('keyword') || '';
  const statusFilter = Object.hasOwn(couponStatuses, params.get('status')) ? params.get('status') : '';
  const typeFilter = ['fixed', 'percent'].includes(params.get('type')) ? params.get('type') : '';
  const requestedPage = /^\d+$/.test(params.get('page') || '') ? Math.max(1, Math.min(2147483647, Number(params.get('page')))) : 1;
  const [search, setSearch] = useState(keyword);
  const [list, setList] = useState({ token, status: 'loading', items: [], error: '' });
  const [reload, setReload] = useState(0);
  const [selection, setSelection] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(Date.now);
  const mutation = useRef(null);
  const state = list.token === token ? list : { status: 'loading', items: [], error: '' };
  const loading = state.status === 'loading';

  useEffect(() => {
    document.title = 'Quản lý phiếu giảm giá | TECHSTORE Admin';
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => { document.title = 'TECHSTORE'; clearInterval(timer); };
  }, []);
  useEffect(() => () => mutation.current?.abort(), [token]);
  useEffect(() => { setSearch(keyword); }, [keyword]);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setList({ token, status: 'loading', items: [], error: '' });
    listAdminCoupons(token, controller.signal).then(items => {
      if (!controller.signal.aborted) { setList({ token, status: 'ready', items, error: '' }); setNow(Date.now()); }
    }).catch(error => {
      if (controller.signal.aborted) return;
      if (error.status === 401) clearAuthSession(token);
      setList({ token, status: 'error', items: [], error: error.message });
    });
    return () => controller.abort();
  }, [token, reload]);

  const filtered = useMemo(() => state.items.filter(coupon => (!keyword || searchText(`${coupon.code} ${coupon.description || ''}`).includes(searchText(keyword.trim())))
    && (!statusFilter || couponStatus(coupon, now) === statusFilter) && (!typeFilter || coupon.discountType === typeFilter)), [state.items, keyword, statusFilter, typeFilter, now]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => {
    if (state.status === 'ready' && page !== requestedPage) setParams(current => { const next = new URLSearchParams(current); next.set('page', String(page)); return next; }, { replace: true });
  }, [page, requestedPage, state.status, setParams]);

  function filter(changes) {
    if (busy) return;
    setParams(current => {
      const next = new URLSearchParams(current); next.delete('page');
      for (const [key, value] of Object.entries(changes)) { if (value) next.set(key, String(value)); else next.delete(key); }
      return next;
    });
  }
  function clearActionErrors() { setActionError(''); setFieldErrors({}); }
  function open(kind, coupon = null) { clearActionErrors(); setNotice(''); setSelection({ kind, coupon }); }
  function close() { if (!mutation.current) { setSelection(null); clearActionErrors(); } }
  async function mutate(kind, coupon, values) {
    if (!token || mutation.current || loading) return;
    const controller = new AbortController(); mutation.current = controller;
    setBusy(true); clearActionErrors(); setNotice('');
    try {
      const result = kind === 'delete' ? await deleteAdminCoupon(token, coupon.id, controller.signal)
        : kind === 'create' ? await createAdminCoupon(token, values, controller.signal)
          : await updateAdminCoupon(token, coupon.id, values, controller.signal);
      if (controller.signal.aborted) return;
      setList(current => ({ ...current, items: kind === 'create' ? [result, ...current.items]
        : kind === 'delete' ? current.items.filter(item => item.id !== coupon.id) : current.items.map(item => item.id === coupon.id ? result : item) }));
      setSelection(null); setNow(Date.now());
      setNotice(kind === 'create' ? `Đã tạo phiếu ${result.code}.` : kind === 'delete' ? `Đã xóa phiếu ${coupon.code}.`
        : kind === 'toggle' ? `${result.isActive ? 'Đã bật' : 'Đã tắt'} phiếu ${result.code}.` : `Đã cập nhật phiếu ${result.code}.`);
      if (kind === 'create') setParams({});
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error.status === 401) clearAuthSession(token);
      setActionError(error.message); setFieldErrors(error.fieldErrors ?? {});
    } finally {
      if (!controller.signal.aborted) setBusy(false);
      if (mutation.current === controller) mutation.current = null;
    }
  }
  const stats = [['Tổng số phiếu', state.items.length, 'all'], ...['active', 'upcoming', 'expired'].map(status => [couponStatuses[status], state.items.filter(item => couponStatus(item, now) === status).length, status])];
  return <div className="admin-coupons-page">
    <div className="ac-page-heading"><div><h1>QUẢN LÝ PHIẾU GIẢM GIÁ</h1><p>Tạo ưu đãi, thiết lập điều kiện và quản lý thời gian áp dụng.</p></div>
      <button type="button" className="ac-button ac-primary ac-create" disabled={busy || loading || state.status !== 'ready'} onClick={() => open('create')}><span aria-hidden="true">＋</span> Tạo phiếu giảm giá</button></div>
    <div className="ac-stats" aria-label="Thống kê phiếu giảm giá" aria-busy={loading}>{stats.map(([label, count, status]) =>
      <div className={`ac-stat ac-stat-${status}`} key={status}><div><p>{label}</p><strong>{state.status === 'ready' ? count.toLocaleString('vi-VN') : '—'}</strong></div><span className="ac-stat-icon"><StoreIcon name={status === 'active' ? 'check' : 'ticket'} size={22} /></span></div>)}</div>
    {notice && <p className="ac-message ac-success" role="status">{notice}</p>}
    {actionError && !selection && <div className="ac-message ac-error" role="alert"><p>{actionError}</p><button type="button" disabled={busy} onClick={() => { clearActionErrors(); setReload(value => value + 1); }}>Tải lại danh sách</button></div>}
    <section className="ac-panel" aria-labelledby="ac-list-title">
      <div className="ac-list-heading"><div><h2 id="ac-list-title">Danh sách phiếu giảm giá</h2><p>Quản lý mã ưu đãi dùng tại giỏ hàng và trang đặt hàng.</p></div>
        <button type="button" className="ac-button ac-reload" disabled={loading || busy} onClick={() => { clearActionErrors(); setNotice(''); setReload(value => value + 1); }}>Tải lại</button></div>
      <form className="ac-filters" onSubmit={event => { event.preventDefault(); filter({ keyword: search.trim() }); }}>
        <label className="ac-search"><span className="ac-sr-only">Tìm mã hoặc mô tả phiếu</span><StoreIcon name="search" size={19} /><input type="search" value={search} onChange={event => setSearch(event.target.value)} disabled={busy} placeholder="Tìm mã hoặc mô tả phiếu…" maxLength={255} /></label>
        <select aria-label="Lọc trạng thái phiếu" value={statusFilter} disabled={busy} onChange={event => filter({ status: event.target.value })}><option value="">Tất cả trạng thái</option>{Object.entries(couponStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
        <select aria-label="Lọc loại giảm giá" value={typeFilter} disabled={busy} onChange={event => filter({ type: event.target.value })}><option value="">Tất cả loại giảm</option><option value="percent">Phần trăm</option><option value="fixed">Số tiền cố định</option></select>
        <button type="submit" className="ac-button" disabled={busy}>Tìm kiếm</button>
        {(keyword || statusFilter || typeFilter) && <button type="button" className="ac-clear" disabled={busy} onClick={() => { setSearch(''); setParams({}); }}>Xóa bộ lọc</button>}
      </form>
      {state.error ? <div className="ac-empty" role="alert"><StoreIcon name="ticket" size={42} /><h3>Chưa tải được phiếu giảm giá</h3><p>{state.error}</p><button type="button" className="ac-button" onClick={() => setReload(value => value + 1)}>Thử lại</button></div>
        : loading ? <div className="ac-empty" role="status"><span className="ac-loading" />Đang tải phiếu giảm giá…</div>
          : rows.length === 0 ? <div className="ac-empty"><StoreIcon name="ticket" size={42} /><h3>{state.items.length ? 'Không có phiếu phù hợp' : 'Chưa có phiếu giảm giá'}</h3><p>{state.items.length ? 'Thử thay đổi mã tìm kiếm hoặc bộ lọc.' : 'Tạo phiếu đầu tiên để khách hàng sử dụng khi mua sắm.'}</p>
            {!state.items.length && <button type="button" className="ac-button ac-primary" disabled={busy} onClick={() => open('create')}>Tạo phiếu giảm giá</button>}</div>
            : <div className="ac-table-wrap"><table className="ac-table"><thead><tr><th scope="col">Mã phiếu</th><th scope="col">Mức giảm</th><th scope="col">Điều kiện</th><th scope="col">Thời gian áp dụng</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th></tr></thead>
              <tbody>{rows.map(coupon => <tr key={coupon.id} data-coupon-id={coupon.id}>
                <th scope="row"><div className="ac-coupon-code"><StoreIcon name="ticket" size={19} /><strong>{coupon.code}</strong></div><p className="ac-description" title={coupon.description || ''}>{coupon.description || 'Chưa có mô tả'}</p></th>
                <td data-label="Mức giảm"><div><strong className="ac-discount">{coupon.discountType === 'percent' ? `${coupon.discountValue}%` : money(coupon.discountValue)}</strong><small>{coupon.discountType === 'percent' ? 'Theo phần trăm' : 'Số tiền cố định'}</small>
                  {coupon.maxDiscountAmount != null && <small>Tối đa {money(coupon.maxDiscountAmount)}</small>}</div></td>
                <td data-label="Điều kiện"><div><span>Đơn từ {money(coupon.minOrderAmount)}</span><small>{coupon.usageLimit == null ? 'Không giới hạn lượt dùng' : `Giới hạn ${coupon.usageLimit.toLocaleString('vi-VN')} lượt dùng`}</small></div></td>
                <td data-label="Thời gian"><div className="ac-dates"><time dateTime={coupon.startsAt}>{dateText(coupon.startsAt)}</time><small>đến {dateText(coupon.expiresAt)}</small></div></td>
                <td data-label="Trạng thái"><span className={`ac-status ac-status-${couponStatus(coupon, now)}`}>{couponStatuses[couponStatus(coupon, now)]}</span></td>
                <td className="ac-actions"><button type="button" className="ac-row-button ac-edit" disabled={busy} onClick={() => open('edit', coupon)} aria-label={`Sửa phiếu ${coupon.code}`}>Sửa</button>
                  <button type="button" className="ac-row-button ac-toggle" disabled={busy} onClick={() => mutate('toggle', coupon, { ...couponPayload(coupon), isActive: !coupon.isActive })} aria-label={`${coupon.isActive ? 'Tắt' : 'Bật'} phiếu ${coupon.code}`}>{coupon.isActive ? 'Tắt' : 'Bật'}</button>
                  <button type="button" className="ac-row-button ac-delete" disabled={busy} onClick={() => open('delete', coupon)} aria-label={`Xóa phiếu ${coupon.code}`}>Xóa</button></td>
              </tr>)}</tbody></table></div>}
      {state.status === 'ready' && <div className="ac-pagination"><p role="status">{filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} / {filtered.length} phiếu</p>
        <nav aria-label="Phân trang phiếu giảm giá"><button type="button" className="ac-button" aria-label="Trang phiếu trước" disabled={page <= 1 || busy} onClick={() => filter({ page: page - 1 })}>‹</button><span>{page} / {totalPages}</span><button type="button" className="ac-button" aria-label="Trang phiếu sau" disabled={page >= totalPages || busy} onClick={() => filter({ page: page + 1 })}>›</button></nav></div>}
    </section>
    {selection && selection.kind !== 'delete' && <CouponEditor coupon={selection.coupon} pending={busy} error={actionError} serverErrors={fieldErrors} onClose={close}
      onChange={clearActionErrors} onSave={values => mutate(selection.kind, selection.coupon, values)} />}
    {selection?.kind === 'delete' && <CouponDialog title="Xóa phiếu giảm giá?" pending={busy} onClose={close}>
      <p className="ac-delete-code">{selection.coupon.code}</p><p className="ac-delete-note">Phiếu sẽ ngừng áp dụng và được gỡ khỏi danh sách. Đơn hàng đã dùng phiếu vẫn giữ nguyên.</p>
      {actionError && <p className="ac-message ac-error" role="alert">{actionError}</p>}
      <div className="ac-dialog-actions"><button type="button" className="ac-button" disabled={busy} onClick={close}>Hủy</button><button type="button" className="ac-button ac-danger ac-confirm-delete" disabled={busy} onClick={() => mutate('delete', selection.coupon)}>{busy ? 'Đang xóa…' : 'Xóa phiếu'}</button></div>
    </CouponDialog>}
  </div>;
}
