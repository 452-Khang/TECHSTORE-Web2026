import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import StoreIcon from '../StoreIcon.jsx';

type Props = {
  open: boolean;
  productName: string;
  dirty: boolean;
  pending: boolean;
  onClose: () => void;
  onDiscard: () => void;
  children: (requestClose: () => void) => ReactNode;
};

export function ReviewWriteIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m16 3 5 5M4 20l1-5L17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19l-5 1Z" />
  </svg>;
}

export default function ReviewModal({ open, productName, dirty, pending, onClose, onDiscard, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const beforeConfirm = useRef<HTMLElement | null>(null);
  const pointerOutside = useRef(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  useLayoutEffect(() => {
    if (!open) setConfirmDiscard(false);
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const gap = Math.max(0, window.innerWidth - documentElement.clientWidth);
    const padding = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.overflow = 'hidden';
    if (gap) body.style.paddingRight = `${padding + gap}px`;
    // Native modal semantics make the rest of the document inert, including the mobile purchase bar.
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>('.pd-review-rating input:checked, .pd-review-rating input')?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
      if (previousFocus?.isConnected && !previousFocus.matches(':disabled')) previousFocus.focus({ preventScroll: true });
    };
  }, [open]);

  useLayoutEffect(() => {
    if (confirmDiscard) dialogRef.current?.querySelector<HTMLElement>('[data-review-continue]')?.focus();
  }, [confirmDiscard]);

  function requestClose() {
    if (pending) return;
    if (dirty) {
      beforeConfirm.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setConfirmDiscard(true);
    } else onClose();
  }

  if (!open) return null;
  return createPortal(<div className="product-detail-page pd-review-modal-root">
    <dialog ref={dialogRef} id="pd-review-dialog" className="pd-review-modal" role="dialog" aria-modal="true"
      aria-labelledby="pd-review-modal-title" aria-describedby="pd-review-modal-product"
      onCancel={(event) => { event.preventDefault(); requestClose(); }}
      onPointerDown={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        pointerOutside.current = event.target === event.currentTarget
          && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom);
      }}
      onClick={(event) => { if (event.target === event.currentTarget && pointerOutside.current) requestClose(); }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') { event.preventDefault(); requestClose(); return; }
        if (event.key !== 'Tab') return;
        const elements = [...event.currentTarget.querySelectorAll<HTMLElement>('button, input, textarea, select, a[href], [tabindex="0"]')]
          .filter((element) => !element.matches(':disabled') && element.getClientRects().length > 0);
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}>
      <header className="pd-review-modal-header">
        <div><h2 id="pd-review-modal-title">Viết đánh giá của bạn</h2><p id="pd-review-modal-product">{productName}</p></div>
        <button type="button" className="pd-review-modal-close" aria-label="Đóng" disabled={pending} onClick={requestClose}><StoreIcon name="close" size={22} /></button>
      </header>
      {confirmDiscard ? <div className="pd-review-discard" role="group" aria-labelledby="pd-review-discard-title">
        <h3 id="pd-review-discard-title">Bỏ bản nháp đánh giá?</h3>
        <p>Nội dung chưa gửi sẽ bị xóa nếu bạn chọn bỏ.</p>
        <div className="pd-review-modal-actions">
          <button type="button" className="pd-review-secondary" data-review-continue onClick={() => {
            setConfirmDiscard(false);
            requestAnimationFrame(() => {
              const target = beforeConfirm.current;
              if (target?.isConnected) target.focus();
              else dialogRef.current?.querySelector<HTMLElement>('.pd-review-rating input')?.focus();
            });
          }}>Tiếp tục viết</button>
          <button type="button" className="pd-review-submit" onClick={() => { setConfirmDiscard(false); onDiscard(); }}>Bỏ</button>
        </div>
      </div> : children(requestClose)}
    </dialog>
  </div>, document.body);
}
