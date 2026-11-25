import { useLayoutEffect, useRef, useState } from 'react';

import { createPortal } from 'react-dom';
import StoreIcon from '../StoreIcon.jsx';

let openDialogCount = 0;
let restorePageScroll;

function lockPageScroll() {
  if (openDialogCount === 0) {
    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const gap = Math.max(0, window.innerWidth - documentElement.clientWidth);
    const padding = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.overflow = 'hidden';
    if (gap) body.style.paddingRight = `${padding + gap}px`;
    restorePageScroll = () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
    };
  }
  openDialogCount++;
  return () => {
    if (--openDialogCount === 0) {
      restorePageScroll?.();
      restorePageScroll = undefined;
    }
  };
}

export function ReviewWriteIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m16 3 5 5M4 20l1-5L17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19l-5 1Z" />
  </svg>;
}

export default function ReviewModal({ open, productName, dirty, pending, onClose, onDiscard, children,
  id = 'pd-review-dialog', title = 'Viết đánh giá của bạn' }) {
  const titleId = id === 'pd-review-dialog' ? 'pd-review-modal-title' : `${id}-title`;
  const productId = id === 'pd-review-dialog' ? 'pd-review-modal-product' : `${id}-product`;
  const dialogRef = useRef(null);
  const beforeConfirm = useRef(null);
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
    const unlockPageScroll = lockPageScroll();
    // Native modal semantics make the rest of the document inert, including the mobile purchase bar.
    dialog.showModal();
    dialog.querySelector('.pd-review-rating input:checked, .pd-review-rating input')?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      unlockPageScroll();
      if (previousFocus?.isConnected && !previousFocus.matches(':disabled')) previousFocus.focus({ preventScroll: true });
    };
  }, [open]);

  useLayoutEffect(() => {
    if (confirmDiscard) dialogRef.current?.querySelector('[data-review-continue]')?.focus();
  }, [confirmDiscard]);

  function requestClose() {
    if (pending) return;
    if (dirty) {
      beforeConfirm.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setConfirmDiscard(true);
    } else onClose();
  }

  if (!open) return null;
  return createPortal(<div className={`
product-detail-page pd-review-modal-root
  component:[--pd-brand:#2563eb] component:[--pd-brand-hover:#2159d4] component:[--pd-yellow:#f6d94f] component:[--pd-red:#dc2626] component:[--pd-green:#16a34a]
  component:[--pd-ink:#1f1f1f] component:[--pd-muted:#5f5f5f] component:[--pd-surface:#f7f6f3] component:[--pd-border:#e6e4df] component:[--pd-card:#ffffff]
  component:[--pd-zebra:#faf9f7] component:[--pd-track:#eceae5] component:[--pd-star:#a36900] component:[--pd-star-empty:#d4d1ca] component:[--pd-error:#b91c1c]
  component:[--pd-red-soft:#fff5f4] component:[--pd-green-text:#166534] component:[--pd-amber:#9a5b00] component:[--pd-shadow:0_1px_2px_rgba(0,_0,_0,_0.06)] component:grid
  component:[animation-name:pd-arrive] component:[animation-duration:220ms] component:[animation-timing-function:ease-out] component:[animation-delay:0s]
  component:[animation-iteration-count:1] component:[animation-direction:normal] component:[animation-fill-mode:none] component:[animation-play-state:running]
  component:pt-[24px] component:pb-[64px] component:text-[color:var(--pd-ink)] component:[gap:32px] component:[&_:focus-visible]:[outline:2px_solid_var(--pd-brand)]
  component:[&_:focus-visible]:[outline-offset:4px] component:[&_a:hover]:text-[color:var(--pd-brand-hover)] component:[&.detail-state]:[justify-items:start]
  component:[&.detail-state]:min-h-[50vh] component:[&.detail-state]:[align-content:center] component:[&.detail-state]:[gap:16px] component:[&.detail-skeleton]:min-h-[65vh]
  component:max-860:pt-[18px] component:max-860:pb-[190px] component:max-860:[gap:24px] component:max-479:[gap:20px] component:[&_#pd-review-form]:[scroll-margin-top:100px]
  component:[&.pd-review-modal-root]:[display:contents] component:[&.pd-review-modal-root]:[animation-name:none] component:[&.pd-review-modal-root]:[animation-duration:0s]
  component:[&.pd-review-modal-root]:[animation-timing-function:ease] component:[&.pd-review-modal-root]:[animation-delay:0s]
  component:[&.pd-review-modal-root]:[animation-iteration-count:1] component:[&.pd-review-modal-root]:[animation-direction:normal]
  component:[&.pd-review-modal-root]:[animation-fill-mode:none] component:[&.pd-review-modal-root]:[animation-play-state:running]
  component:motion-reduce:[animation-name:none]! component:motion-reduce:[animation-duration:0s]! component:motion-reduce:[animation-timing-function:ease]!
  component:motion-reduce:[animation-delay:0s]! component:motion-reduce:[animation-iteration-count:1]! component:motion-reduce:[animation-direction:normal]!
  component:motion-reduce:[animation-fill-mode:none]! component:motion-reduce:[animation-play-state:running]! component:motion-reduce:[transition:none]!
  component:motion-reduce:[&_*]:[animation-name:none]! component:motion-reduce:[&_*]:[animation-duration:0s]! component:motion-reduce:[&_*]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*]:[animation-delay:0s]! component:motion-reduce:[&_*]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*]:[animation-direction:normal]! component:motion-reduce:[&_*]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*]:[animation-play-state:running]! component:motion-reduce:[&_*]:[transition:none]! component:motion-reduce:[&_*::before]:[animation-name:none]!
  component:motion-reduce:[&_*::before]:[animation-duration:0s]! component:motion-reduce:[&_*::before]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*::before]:[animation-delay:0s]! component:motion-reduce:[&_*::before]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*::before]:[animation-direction:normal]! component:motion-reduce:[&_*::before]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*::before]:[animation-play-state:running]! component:motion-reduce:[&_*::before]:[transition:none]!
`}>
    <dialog ref={dialogRef} id={id} className={`
pd-review-modal
  component:[.product-detail-page_&]:max-h-[90dvh] component:[.product-detail-page_&]:w-[min(560px,_calc(100vw_-_32px))] component:[.product-detail-page_&]:max-w-none
  component:[.product-detail-page_&]:[overflow:hidden] component:[.product-detail-page_&]:z-[1000] component:[.product-detail-page_&]:text-[color:var(--pd-ink)]
  component:[.product-detail-page_&]:[box-shadow:0_4px_12px_rgba(0,_0,_0,_.06)] component:[.product-detail-page_&]:[padding:0]
  component:[.product-detail-page_&]:[margin:auto] component:[.product-detail-page_&]:[border-radius:12px]
  component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:[.product-detail-page_&[open]]:flex component:[.product-detail-page_&[open]]:[animation-name:pd-review-modal-enter]
  component:[.product-detail-page_&[open]]:[animation-duration:180ms] component:[.product-detail-page_&[open]]:[animation-timing-function:ease-out]
  component:[.product-detail-page_&[open]]:[animation-delay:0s] component:[.product-detail-page_&[open]]:[animation-iteration-count:1]
  component:[.product-detail-page_&[open]]:[animation-direction:normal] component:[.product-detail-page_&[open]]:[animation-fill-mode:none]
  component:[.product-detail-page_&[open]]:[animation-play-state:running] component:[.product-detail-page_&[open]]:flex-col
  component:[.product-detail-page_&::backdrop]:[animation-name:pd-review-overlay-enter] component:[.product-detail-page_&::backdrop]:[animation-duration:180ms]
  component:[.product-detail-page_&::backdrop]:[animation-timing-function:ease-out] component:[.product-detail-page_&::backdrop]:[animation-delay:0s]
  component:[.product-detail-page_&::backdrop]:[animation-iteration-count:1] component:[.product-detail-page_&::backdrop]:[animation-direction:normal]
  component:[.product-detail-page_&::backdrop]:[animation-fill-mode:none] component:[.product-detail-page_&::backdrop]:[animation-play-state:running]
  component:[.product-detail-page_&::backdrop]:[background:rgba(0,_0,_0,_.45)] component:max-639:[.product-detail-page_&]:fixed
  component:max-639:[.product-detail-page_&]:top-auto component:max-639:[.product-detail-page_&]:right-0 component:max-639:[.product-detail-page_&]:bottom-0
  component:max-639:[.product-detail-page_&]:left-0 component:max-639:[.product-detail-page_&]:max-h-[90dvh] component:max-639:[.product-detail-page_&]:w-full
  component:max-639:[.product-detail-page_&]:[border-bottom-width:0] component:max-639:[.product-detail-page_&]:[border-bottom-style:none]
  component:max-639:[.product-detail-page_&]:[border-bottom-color:currentColor] component:max-639:[.product-detail-page_&]:[margin:0px]
  component:max-639:[.product-detail-page_&]:[border-radius:16px_16px_0_0] component:max-639:[.product-detail-page_&[open]]:[animation-name:pd-review-sheet-enter]
  component:motion-reduce:[.product-detail-page_&::backdrop]:[animation-name:none] component:motion-reduce:[.product-detail-page_&::backdrop]:[animation-duration:0s]
  component:motion-reduce:[.product-detail-page_&::backdrop]:[animation-timing-function:ease] component:motion-reduce:[.product-detail-page_&::backdrop]:[animation-delay:0s]
  component:motion-reduce:[.product-detail-page_&::backdrop]:[animation-iteration-count:1]
  component:motion-reduce:[.product-detail-page_&::backdrop]:[animation-direction:normal]
  component:motion-reduce:[.product-detail-page_&::backdrop]:[animation-fill-mode:none]
  component:motion-reduce:[.product-detail-page_&::backdrop]:[animation-play-state:running]
`} role="dialog" aria-modal="true"
      aria-labelledby={titleId} aria-describedby={productId}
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
        const elements = [...event.currentTarget.querySelectorAll('button, input, textarea, select, a[href], [tabindex="0"]')]
          .filter((element) => !element.matches(':disabled') && element.getClientRects().length > 0);
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}>
      <header className={`
pd-review-modal-header
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:shrink-[0] component:[.product-detail-page_&]:items-start
  component:[.product-detail-page_&]:justify-between component:[.product-detail-page_&]:[border-bottom-width:1px]
  component:[.product-detail-page_&]:[border-bottom-style:solid] component:[.product-detail-page_&]:[border-bottom-color:var(--pd-border)]
  component:[.product-detail-page_&]:[padding:20px_24px_20px_24px] component:[.product-detail-page_&]:[gap:16px] component:[.product-detail-page_&_h2]:text-[length:20px]
  component:[.product-detail-page_&_h2]:[line-height:28px] component:[.product-detail-page_&_h2]:[font-weight:700] component:[.product-detail-page_&_p]:mt-[6px]
  component:[.product-detail-page_&_p]:text-[length:13px] component:[.product-detail-page_&_p]:text-[color:var(--pd-muted)]
  component:[.product-detail-page_&_p]:[line-height:22px] component:[.product-detail-page_&_p]:[overflow-wrap:anywhere]
  component:max-639:[.product-detail-page_&]:[padding:18px_16px_18px_16px]
`}>
        <div><h2 id={titleId}>{title}</h2><p id={productId}>{productName}</p></div>
        <button type="button" className={`
pd-review-modal-close
  component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:h-[36px] component:[.product-detail-page_&]:w-[36px]
  component:[.product-detail-page_&]:shrink-[0] component:[.product-detail-page_&]:place-items-center component:[.product-detail-page_&]:[border-radius:8px]
  component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:[.product-detail-page_&:hover:enabled]:[background:var(--pd-surface)]
`} aria-label="Đóng" disabled={pending} onClick={requestClose}><StoreIcon name="close" size={22} /></button>
      </header>
      {confirmDiscard ? <div className={`
pd-review-discard
  component:[.product-detail-page_&]:[padding:24px] component:[.product-detail-page_&_h3]:text-[length:18px] component:[.product-detail-page_&_h3]:[line-height:26px]
  component:[.product-detail-page_&_h3]:[font-weight:650] component:[.product-detail-page_&_p]:mt-[12px] component:[.product-detail-page_&_p]:mb-[20px]
  component:[.product-detail-page_&_p]:text-[length:14px] component:[.product-detail-page_&_p]:text-[color:var(--pd-muted)]
  component:[.product-detail-page_&_p]:[line-height:24px]
`} role="group" aria-labelledby="pd-review-discard-title">
        <h3 id="pd-review-discard-title">Bỏ bản nháp đánh giá?</h3>
        <p>Nội dung chưa gửi sẽ bị xóa nếu bạn chọn bỏ.</p>
        <div className={`
pd-review-modal-actions
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:shrink-[0] component:[.product-detail-page_&]:justify-end
  component:[.product-detail-page_&]:pt-[16px] component:[.product-detail-page_&]:pb-[16px] component:[.product-detail-page_&]:[border-top-width:1px]
  component:[.product-detail-page_&]:[border-top-style:solid] component:[.product-detail-page_&]:[border-top-color:var(--pd-border)]
  component:[.product-detail-page_&]:[gap:12px] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:max-639:[.product-detail-page_&]:pb-[max(16px,_env(safe-area-inset-bottom))] component:max-639:[.product-detail-page_&_>_button]:flex-[1]
`}>
          <button type="button" className={`
pd-review-secondary
  component:[.product-detail-page_&]:min-h-[44px] component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&]:[font-weight:600] component:[.product-detail-page_&]:[padding:10px_18px_10px_18px]
  component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-brand)]
  component:[.product-detail-page_&]:[background:var(--pd-card)] component:[.product-detail-page_&:hover:enabled]:[background:var(--pd-surface)]
  component:[.product-detail-page_&:disabled]:[cursor:not-allowed] component:[.product-detail-page_&:disabled]:opacity-[.55]
`} data-review-continue onClick={() => {
            setConfirmDiscard(false);
            requestAnimationFrame(() => {
              const target = beforeConfirm.current;
              if (target?.isConnected) target.focus();
              else dialogRef.current?.querySelector('.pd-review-rating input')?.focus();
            });
          }}>Tiếp tục viết</button>
          <button type="button" className={`
pd-review-submit
  component:[.product-detail-page_&]:mt-[8px] component:[.product-detail-page_&]:min-h-[46px] component:[.product-detail-page_&]:text-[length:14px]
  component:[.product-detail-page_&]:text-[color:var(--pd-card)] component:[.product-detail-page_&]:[line-height:20px] component:[.product-detail-page_&]:[font-weight:650]
  component:[.product-detail-page_&]:[transition:background_180ms,_transform_180ms] component:[.product-detail-page_&]:[padding:12px_20px_12px_20px]
  component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border:2px_solid_var(--pd-brand)]
  component:[.product-detail-page_&]:[background:var(--pd-brand)] component:[.product-detail-page_&:hover:enabled]:[transform:translateY(-1px)]
  component:[.product-detail-page_&:hover:enabled]:[border-color:var(--pd-brand)] component:[.product-detail-page_&:hover:enabled]:[background:var(--pd-brand-hover)]
  component:[.product-detail-page_&:disabled]:[cursor:not-allowed] component:[.product-detail-page_&:disabled]:opacity-[.55]
  component:[.product-detail-page_.pd-review-modal-actions_&]:mt-0
`} onClick={() => { setConfirmDiscard(false); onDiscard(); }}>Bỏ</button>
        </div>
      </div> : children(requestClose)}
    </dialog>
  </div>, document.body);
}
