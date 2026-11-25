import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import StoreIcon from '../StoreIcon.jsx';
import { checkCoupon } from '../../services/couponApi.js';
import { money } from '../../services/cartPresentation.js';
import couponEmptyImage from '../../assets/coupon-empty.png';
import '../../styles/cart-coupon.css';

function TicketIcon({ size = 26 }) {
  return <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 5h20a1 1 0 0 1 1 1v5a3 3 0 0 0 0 6v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a3 3 0 0 0 0-6V6a1 1 0 0 1 1-1Z" />
    <path d="M17 5v3m0 5v2m0 5v3" />
  </svg>;
}

function CouponDialog({ coupon, subtotal, disabled, onClose, triggerRef }) {
  const dialog = useRef(null);
  const input = useRef(null);
  const request = useRef(null);
  const [draft, setDraft] = useState('');
  const [candidate, setCandidate] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const selected = candidate?.subtotal === subtotal ? candidate.data : coupon.applied;

  useEffect(() => {
    const previousFocus = triggerRef.current || document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current.showModal();
    input.current.focus();
    return () => {
      request.current?.abort();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);
  useEffect(() => {
    request.current?.abort(); request.current = null; setBusy(false); setCandidate(null); setError('');
  }, [subtotal]);

  async function apply(event) {
    event.preventDefault();
    event.stopPropagation();
    if (request.current || busy || disabled || !draft.trim()) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true); setError('');
    try {
      const data = await checkCoupon(draft, subtotal, controller.signal);
      if (!controller.signal.aborted) { setCandidate({ subtotal, data }); setDraft(''); }
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause.message);
    } finally {
      if (request.current === controller) request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return createPortal(<dialog ref={dialog} className="coupon-dialog" aria-labelledby="coupon-dialog-title"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); } }}
    onClick={event => { if (event.target === event.currentTarget) {
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
    } }}>
    <div className="coupon-dialog-content">
      <header className="coupon-dialog-heading">
        <h2 id="coupon-dialog-title">Sử dụng mã giảm giá</h2>
        <button type="button" className="coupon-close" aria-label="Đóng hộp thoại mã giảm giá" onClick={onClose}><StoreIcon name="close" size={26} /></button>
      </header>
      <form className="coupon-entry" onSubmit={apply} aria-busy={busy}>
        <label className="coupon-sr-only" htmlFor="cart-coupon-code">Mã giảm/Phiếu mua hàng</label>
        <div className="coupon-entry-controls">
          <input ref={input} id="cart-coupon-code" value={draft} maxLength={40} autoComplete="off" spellCheck={false}
            placeholder="Nhập Mã giảm/Phiếu mua hàng" disabled={busy || disabled}
            aria-invalid={Boolean(error)} aria-describedby={error ? 'cart-coupon-error' : undefined}
            onChange={event => { setDraft(event.target.value); setError(''); }} />
          <button type="submit" disabled={!draft.trim() || busy || disabled}>{busy ? 'Đang kiểm tra…' : 'Áp dụng'}</button>
        </div>
        {error && <p id="cart-coupon-error" className="coupon-error" role="alert">{error}</p>}
      </form>
      {selected ? <div className="coupon-result" role="status">
        <div className="coupon-ticket"><span className="coupon-ticket-icon"><TicketIcon size={38} /></span>
          <div><strong>{selected.code}</strong><p>Giảm {money(selected.discountAmount)}</p><span>Đã kiểm tra cho giỏ hàng hiện tại</span></div>
          <StoreIcon name="check" size={24} />
        </div>
        <div className="coupon-preview"><span>Tổng thanh toán sau giảm</span><strong>{money(selected.totalAmount)}</strong></div>
        <button type="button" className="coupon-remove" disabled={busy || disabled} onClick={() => { setCandidate(null); coupon.remove(); }}>Bỏ mã giảm giá</button>
      </div> : <div className="coupon-empty">
        <div className="coupon-illustration"><img src={couponEmptyImage} width="340" height="300" alt="" /></div>
        <h3>Mã giảm giá trống</h3>
        <p>Vui lòng nhập mã giảm vào thanh bên trên hoặc tham gia chương trình tặng mã.</p>
      </div>}
      <button type="button" className="coupon-confirm" disabled={busy || disabled || (coupon.pending && !selected)}
        onClick={() => { if (selected) coupon.select(selected); onClose(); }}>Xác nhận</button>
    </div>
  </dialog>, document.body);
}

export default function CartCoupon({ coupon, subtotal, disabled = false }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  return <div className="cart-coupon-section">
    <button ref={triggerRef} type="button" className="cart-coupon-trigger" aria-haspopup="dialog" aria-expanded={open}
      disabled={disabled} onClick={() => setOpen(true)}>
      <TicketIcon /><span>Mã giảm{coupon.code && <small>{coupon.code}</small>}</span>
      <StoreIcon name="chevron" className="cart-coupon-chevron" size={24} />
    </button>
    {coupon.applied && <div className="coupon-applied" role="status"><span><StoreIcon name="check" size={16} /> Đã giảm {money(coupon.applied.discountAmount)}</span>
      <button type="button" disabled={disabled} onClick={coupon.remove} aria-label="Bỏ mã giảm giá">Bỏ mã</button></div>}
    {coupon.pending && <p className="coupon-status" role="status">Đang kiểm tra mã giảm giá…</p>}
    {coupon.error && <div className="coupon-error" role="alert"><p>{coupon.error}</p>{coupon.code && <div className="coupon-recovery">
      <button type="button" disabled={disabled} onClick={coupon.retry}>Thử lại</button><button type="button" disabled={disabled} onClick={coupon.remove}>Bỏ mã</button>
    </div>}</div>}
    {open && <CouponDialog coupon={coupon} subtotal={subtotal} disabled={disabled} onClose={() => setOpen(false)} triggerRef={triggerRef} />}
  </div>;
}

export function CouponDiscountRow({ coupon }) {
  if (!coupon.applied) return null;
  return <div className="coupon-discount-row"><span>Giảm giá ({coupon.applied.code})</span><strong>−{money(coupon.applied.discountAmount)}</strong></div>;
}
