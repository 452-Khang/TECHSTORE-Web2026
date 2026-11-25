import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import CartProductImage from '../components/cart/CartProductImage.jsx';
import { categories, categoryPath, paths } from '../config/storefront.js';
import { useAuthSession } from '../services/authSession.js';
import { adminOrderMessage, isAdminSession } from '../services/orderingPermissions.js';
import { useServerCart } from '../services/useServerCart.js';
import { cartItemIssue, money } from '../services/cartPresentation.js';



const benefits = [
  { icon: 'shield', label: 'Sản phẩm chính hãng' },
  { icon: 'truck', label: 'Giao hàng toàn quốc' },
  { icon: 'payment', label: 'Thanh toán khi nhận hàng' },
];

function CartDetailIcon({ name }) {
  return <svg className="cart-detail-icon override:[.cart-view_.cart-summary-note_&]:shrink-[0]" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'trash' ? <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" /></>
      : <><rect x="2" y="5" width="20" height="15" rx="2" /><path d="M2 9h20m-5 5h2M5 5V3h13" /></>}
  </svg>;
}

function CartBenefits() {
  return <ul className={`
cart-benefits
  component:mt-[60px] component:grid component:grid-cols-[repeat(3,_minmax(0,_1fr))] component:text-[length:13px] component:text-[color:#505050] component:[line-height:20px]
  component:[padding:18px_24px_18px_24px] component:[border-radius:10px] component:[border:1px_solid_var(--color-line)] component:[gap:16px] component:[background:#f7f7f7]
  component:max-1023:mt-[32px] component:max-767:grid-cols-[minmax(0,_1fr)] component:max-767:[padding:18px] component:max-767:[gap:12px] override:[.cart-view_&]:mt-[24px]
  override:[.cart-view_&]:grid override:[.cart-view_&]:grid-cols-[repeat(3,_minmax(0,_1fr))] override:[.cart-view_&]:[border-top-width:1px]
  override:[.cart-view_&]:[border-top-style:solid] override:[.cart-view_&]:[border-top-color:var(--cart-border)] override:[.cart-view_&]:[border-right-width:0]
  override:[.cart-view_&]:[border-right-style:none] override:[.cart-view_&]:[border-right-color:currentColor] override:[.cart-view_&]:[border-bottom-width:0]
  override:[.cart-view_&]:[border-bottom-style:none] override:[.cart-view_&]:[border-bottom-color:currentColor] override:[.cart-view_&]:[border-left-width:0]
  override:[.cart-view_&]:[border-left-style:none] override:[.cart-view_&]:[border-left-color:currentColor] override:[.cart-view_&]:text-[length:11px]
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&]:[line-height:20px] override:[.cart-view_&]:[padding:24px_0_0_0]
  override:[.cart-view_&]:[border-radius:0] override:[.cart-view_&]:[gap:16px] override:[.cart-view_&]:[background:var(--cart-card)] override:[.cart-view_&_li]:flex
  override:[.cart-view_&_li]:min-w-0 override:[.cart-view_&_li]:items-start override:[.cart-view_&_li]:[gap:8px] override:[.cart-view_&_svg]:shrink-[0]
  override:[.cart-view_&_svg]:text-[color:var(--cart-ink)] override:max-767:[.cart-view_&]:text-[length:10px] override:max-767:[.cart-view_&]:[line-height:18px]
  override:max-767:[.cart-view_&]:[gap:8px] override:max-767:[.cart-view_&_li]:flex-col override:max-767:[.cart-view_&_li]:items-center
  override:max-767:[.cart-view_&_li]:text-center
`} aria-label="Cam kết TechStore">{benefits.map(({ icon, label }) => <li key={icon}>
    {icon === 'payment' ? <CartDetailIcon name="payment" /> : <StoreIcon name={icon} size={20} />}<span>{label}</span>
  </li>)}</ul>;
}

function CartCheckoutAction({ disabled }) {
  const session = useAuthSession();
  if (isAdminSession(session)) {
    return <p className="purchase-access-note mt-5 text-sm text-[color:var(--cart-muted)]" role="note">{adminOrderMessage}</p>;
  }
  return disabled ? <button type="button" className={`
primary-button cart-checkout
  component:inline-flex component:min-h-[44px] component:items-center component:justify-center component:text-[length:13px] component:text-[color:white]
  component:[line-height:22px] component:[font-weight:600] component:[transition:background_.15s] component:mt-[26px] component:w-full
  component:[padding:10px_24px_10px_24px] component:[border-radius:7px] component:[border:1px_solid_transparent] component:[gap:12px] component:[background:#242424]
  component:[&:hover]:[background:#414141] component:[&:disabled]:[cursor:wait] component:[&:disabled]:opacity-[.65] component:[.hero-copy_&]:mt-[28px]
  component:[.hero-copy_&]:min-h-[42px] component:[.hero-copy_&]:text-[length:12px] component:[.hero-copy_&]:[padding:9px_14px_9px_14px]
  component:[.catalog-filters_&]:mt-[4px] component:[.catalog-filters_&]:min-h-[40px] component:[.catalog-filters_&]:text-[length:13px]
  component:[.catalog-filters_&]:[padding:8px_12px_8px_12px] component:[.catalog-empty_&]:mt-[24px] component:[.integration-panel_&]:mt-[28px]
  component:[.cart-empty_>_&]:min-w-[220px] component:[.cart-empty_>_&]:text-[length:13px] component:max-767:[.cart-empty_>_&]:w-full
  component:max-767:[.cart-empty_>_&]:min-w-0 override:[.cart-view_&]:min-h-[48px] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:text-[color:var(--cart-card)] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[font-weight:600]
  override:[.cart-view_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.cart-view_&]:mt-[24px] override:[.cart-view_&]:w-full
  override:[.cart-view_&]:[padding:11px_12px_11px_12px] override:[.cart-view_&]:[border-radius:10px] override:[.cart-view_&]:[border:1px_solid_var(--cart-brand)]
  override:[.cart-view_&]:[background:var(--cart-brand)] override:[.cart-view_&:hover:enabled]:[border-color:var(--cart-brand-hover)]
  override:[.cart-view_&:hover:enabled]:[background:var(--cart-brand-hover)] override:[.cart-view_a&:hover]:[border-color:var(--cart-brand-hover)]
  override:[.cart-view_a&:hover]:[background:var(--cart-brand-hover)] override:[.cart-view_&:active]:[transform:translateY(1px)]
  override:max-767:[.cart-view_.cart-summary_>_&]:hidden override:max-767:[.cart-view_.cart-mobile-checkout_&]:min-h-[48px]
  override:max-767:[.cart-view_.cart-mobile-checkout_&]:text-[length:12px] override:max-767:[.cart-view_.cart-mobile-checkout_&]:[line-height:20px]
  override:max-767:[.cart-view_.cart-mobile-checkout_&]:[padding:8px_10px_8px_10px] override:max-767:[.cart-view_.cart-mobile-checkout_&]:[margin:0px]
  override:motion-reduce:[.cart-view_&:active]:[transform:none] override:[.co-page_&]:min-h-[48px] override:[.co-page_&]:text-[length:14px]
  override:[.co-page_&]:text-[color:var(--co-card)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:[font-weight:600]
  override:[.co-page_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.co-page_&]:mt-[24px] override:[.co-page_&]:w-full
  override:[.co-page_&]:[padding:11px_16px_11px_16px] override:[.co-page_&]:[border-radius:10px] override:[.co-page_&]:[border:1px_solid_var(--co-brand)]
  override:[.co-page_&]:[background:var(--co-brand)] override:[.co-page_&:hover:enabled]:text-[color:var(--co-card)]
  override:[.co-page_&:hover:enabled]:[border-color:var(--co-brand-hover)] override:[.co-page_&:hover:enabled]:[background:var(--co-brand-hover)]
  override:[.co-page_a&:hover]:text-[color:var(--co-card)] override:[.co-page_a&:hover]:[border-color:var(--co-brand-hover)]
  override:[.co-page_a&:hover]:[background:var(--co-brand-hover)] override:[.co-page_&:active:enabled]:[transform:translateY(1px)]
  override:[.co-page_&:disabled]:[cursor:not-allowed] override:[.co-page_&:disabled]:text-[color:var(--co-disabled)] override:[.co-page_&:disabled]:opacity-[1]
  override:[.co-page_&:disabled]:[border-color:var(--co-border)] override:[.co-page_&:disabled]:[background:var(--co-surface)]
  override:motion-reduce:[.co-page_&:active:enabled]:[transform:none] override:[.admin-shell_&]:[background:var(--color-brand)]
  override:[.admin-access-page_&]:[background:var(--color-brand)] override:[.admin-shell_&:hover]:[background:#1d4ed8]
  override:[.admin-access-page_&:hover]:[background:#1d4ed8] override:[.category-form-actions_&]:[padding:10px_18px_10px_18px]
  override:[.product-actions_&]:[padding:10px_16px_10px_16px] override:[.product-actions_&]:[border-radius:7px] override:[.admin-users-search_&]:min-h-[40px]
  override:[.admin-users-search_&]:text-[length:13px] override:[.admin-users-search_&]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&]:min-h-[44px]
  override:[.profile-card_&]:self-start
`} disabled>Tiến hành đặt hàng</button>
    : <Link className={`
primary-button cart-checkout
  component:inline-flex component:min-h-[44px] component:items-center component:justify-center component:text-[length:13px] component:text-[color:white]
  component:[line-height:22px] component:[font-weight:600] component:[transition:background_.15s] component:mt-[26px] component:w-full
  component:[padding:10px_24px_10px_24px] component:[border-radius:7px] component:[border:1px_solid_transparent] component:[gap:12px] component:[background:#242424]
  component:[&:hover]:[background:#414141] component:[&:disabled]:[cursor:wait] component:[&:disabled]:opacity-[.65] component:[.hero-copy_&]:mt-[28px]
  component:[.hero-copy_&]:min-h-[42px] component:[.hero-copy_&]:text-[length:12px] component:[.hero-copy_&]:[padding:9px_14px_9px_14px]
  component:[.catalog-filters_&]:mt-[4px] component:[.catalog-filters_&]:min-h-[40px] component:[.catalog-filters_&]:text-[length:13px]
  component:[.catalog-filters_&]:[padding:8px_12px_8px_12px] component:[.catalog-empty_&]:mt-[24px] component:[.integration-panel_&]:mt-[28px]
  component:[.cart-empty_>_&]:min-w-[220px] component:[.cart-empty_>_&]:text-[length:13px] component:max-767:[.cart-empty_>_&]:w-full
  component:max-767:[.cart-empty_>_&]:min-w-0 override:[.cart-view_&]:min-h-[48px] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:text-[color:var(--cart-card)] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[font-weight:600]
  override:[.cart-view_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.cart-view_&]:mt-[24px] override:[.cart-view_&]:w-full
  override:[.cart-view_&]:[padding:11px_12px_11px_12px] override:[.cart-view_&]:[border-radius:10px] override:[.cart-view_&]:[border:1px_solid_var(--cart-brand)]
  override:[.cart-view_&]:[background:var(--cart-brand)] override:[.cart-view_&:hover:enabled]:[border-color:var(--cart-brand-hover)]
  override:[.cart-view_&:hover:enabled]:[background:var(--cart-brand-hover)] override:[.cart-view_a&:hover]:[border-color:var(--cart-brand-hover)]
  override:[.cart-view_a&:hover]:[background:var(--cart-brand-hover)] override:[.cart-view_&:active]:[transform:translateY(1px)]
  override:max-767:[.cart-view_.cart-summary_>_&]:hidden override:max-767:[.cart-view_.cart-mobile-checkout_&]:min-h-[48px]
  override:max-767:[.cart-view_.cart-mobile-checkout_&]:text-[length:12px] override:max-767:[.cart-view_.cart-mobile-checkout_&]:[line-height:20px]
  override:max-767:[.cart-view_.cart-mobile-checkout_&]:[padding:8px_10px_8px_10px] override:max-767:[.cart-view_.cart-mobile-checkout_&]:[margin:0px]
  override:motion-reduce:[.cart-view_&:active]:[transform:none] override:[.co-page_&]:min-h-[48px] override:[.co-page_&]:text-[length:14px]
  override:[.co-page_&]:text-[color:var(--co-card)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:[font-weight:600]
  override:[.co-page_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.co-page_&]:mt-[24px] override:[.co-page_&]:w-full
  override:[.co-page_&]:[padding:11px_16px_11px_16px] override:[.co-page_&]:[border-radius:10px] override:[.co-page_&]:[border:1px_solid_var(--co-brand)]
  override:[.co-page_&]:[background:var(--co-brand)] override:[.co-page_&:hover:enabled]:text-[color:var(--co-card)]
  override:[.co-page_&:hover:enabled]:[border-color:var(--co-brand-hover)] override:[.co-page_&:hover:enabled]:[background:var(--co-brand-hover)]
  override:[.co-page_a&:hover]:text-[color:var(--co-card)] override:[.co-page_a&:hover]:[border-color:var(--co-brand-hover)]
  override:[.co-page_a&:hover]:[background:var(--co-brand-hover)] override:[.co-page_&:active:enabled]:[transform:translateY(1px)]
  override:[.co-page_&:disabled]:[cursor:not-allowed] override:[.co-page_&:disabled]:text-[color:var(--co-disabled)] override:[.co-page_&:disabled]:opacity-[1]
  override:[.co-page_&:disabled]:[border-color:var(--co-border)] override:[.co-page_&:disabled]:[background:var(--co-surface)]
  override:motion-reduce:[.co-page_&:active:enabled]:[transform:none] override:[.admin-shell_&]:[background:var(--color-brand)]
  override:[.admin-access-page_&]:[background:var(--color-brand)] override:[.admin-shell_&:hover]:[background:#1d4ed8]
  override:[.admin-access-page_&:hover]:[background:#1d4ed8] override:[.category-form-actions_&]:[padding:10px_18px_10px_18px]
  override:[.product-actions_&]:[padding:10px_16px_10px_16px] override:[.product-actions_&]:[border-radius:7px] override:[.admin-users-search_&]:min-h-[40px]
  override:[.admin-users-search_&]:text-[length:13px] override:[.admin-users-search_&]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&]:min-h-[44px]
  override:[.profile-card_&]:self-start
`} to={paths.checkout}>Tiến hành đặt hàng</Link>;
}

function CartLoading() {
  return <section className="cart-loading override:[.cart-view_&]:min-h-[50vh] override:[.cart-view_&]:[margin:24px_0_0_0] override:mt-[32px] override:mb-[32px] override:text-[color:#737373]" role="status" aria-busy="true">
    <p className={`
cart-sr-only
  override:[.cart-view_&]:absolute override:[.cart-view_&]:h-[1px] override:[.cart-view_&]:w-[1px] override:[.cart-view_&]:[overflow:hidden]
  override:[.cart-view_&]:whitespace-nowrap override:[.cart-view_&]:[clip-path:inset(50%)]
`}>Đang tải giỏ hàng…</p>
    <div className={`
cart-loading-layout
  override:[.cart-view_&]:grid override:[.cart-view_&]:grid-cols-[minmax(0,_1fr)_360px] override:[.cart-view_&]:[gap:24px]
  override:max-1023:[.cart-view_&]:grid-cols-[minmax(0,_1fr)]
`} aria-hidden="true"><div className="cart-loading-items override:[.cart-view_&]:grid override:[.cart-view_&]:[gap:16px]">{[0, 1, 2].map(index => <div className={`
cart-skeleton-item
  override:[.cart-view_&]:flex override:[.cart-view_&]:items-center override:[.cart-view_&]:[padding:16px] override:[.cart-view_&]:[border-radius:12px]
  override:[.cart-view_&]:[border:1px_solid_var(--cart-border)] override:[.cart-view_&]:[gap:24px] override:[.cart-view_&_>_div]:grid
  override:[.cart-view_&_>_div]:w-[min(60%,_280px)] override:[.cart-view_&_>_div]:[gap:16px]
`} key={index}>
      <span className={`
cart-skeleton cart-skeleton-image
  override:[.cart-view_&]:block override:[.cart-view_&]:[animation-name:cart-pulse] override:[.cart-view_&]:[animation-duration:1.6s]
  override:[.cart-view_&]:[animation-timing-function:ease-in-out] override:[.cart-view_&]:[animation-delay:0s] override:[.cart-view_&]:[animation-iteration-count:infinite]
  override:[.cart-view_&]:[animation-direction:normal] override:[.cart-view_&]:[animation-fill-mode:none] override:[.cart-view_&]:[animation-play-state:running]
  override:[.cart-view_&]:h-[96px] override:[.cart-view_&]:w-[96px] override:[.cart-view_&]:[border-radius:6px] override:[.cart-view_&]:[background:var(--cart-surface)]
`} /><div><span className={`
cart-skeleton cart-skeleton-name
  override:[.cart-view_&]:block override:[.cart-view_&]:[animation-name:cart-pulse] override:[.cart-view_&]:[animation-duration:1.6s]
  override:[.cart-view_&]:[animation-timing-function:ease-in-out] override:[.cart-view_&]:[animation-delay:0s] override:[.cart-view_&]:[animation-iteration-count:infinite]
  override:[.cart-view_&]:[animation-direction:normal] override:[.cart-view_&]:[animation-fill-mode:none] override:[.cart-view_&]:[animation-play-state:running]
  override:[.cart-view_&]:h-[20px] override:[.cart-view_&]:w-full override:[.cart-view_&]:[border-radius:6px] override:[.cart-view_&]:[background:var(--cart-surface)]
`} /><span className={`
cart-skeleton cart-skeleton-line
  override:[.cart-view_&]:block override:[.cart-view_&]:[animation-name:cart-pulse] override:[.cart-view_&]:[animation-duration:1.6s]
  override:[.cart-view_&]:[animation-timing-function:ease-in-out] override:[.cart-view_&]:[animation-delay:0s] override:[.cart-view_&]:[animation-iteration-count:infinite]
  override:[.cart-view_&]:[animation-direction:normal] override:[.cart-view_&]:[animation-fill-mode:none] override:[.cart-view_&]:[animation-play-state:running]
  override:[.cart-view_&]:h-[16px] override:[.cart-view_&]:w-[60%] override:[.cart-view_&]:[border-radius:6px] override:[.cart-view_&]:[background:var(--cart-surface)]
`} /></div>
    </div>)}</div><div className={`
cart-skeleton cart-skeleton-summary
  override:[.cart-view_&]:block override:[.cart-view_&]:[animation-name:cart-pulse] override:[.cart-view_&]:[animation-duration:1.6s]
  override:[.cart-view_&]:[animation-timing-function:ease-in-out] override:[.cart-view_&]:[animation-delay:0s] override:[.cart-view_&]:[animation-iteration-count:infinite]
  override:[.cart-view_&]:[animation-direction:normal] override:[.cart-view_&]:[animation-fill-mode:none] override:[.cart-view_&]:[animation-play-state:running]
  override:[.cart-view_&]:h-[344px] override:[.cart-view_&]:[border-radius:12px] override:[.cart-view_&]:[border:1px_solid_var(--cart-border)]
  override:[.cart-view_&]:[background:var(--cart-surface)]
`} /></div>
  </section>;
}

function CartQuantity({ item, busy, onUpdate }) {
  const [draft, setDraft] = useState(String(item.quantity));
  useEffect(() => setDraft(String(item.quantity)), [item.quantity]);
  const max = Math.min(99, item.stock);
  const disabled = busy || !item.isAvailable || max < 1;
  async function commit() {
    if (disabled) return;
    const quantity = Math.max(1, Math.min(max, Math.floor(Number(draft) || 1)));
    setDraft(String(quantity));
    if (quantity !== item.quantity && !(await onUpdate(quantity))) setDraft(String(item.quantity));
  }
  return <div className={`
cart-quantity
  component:flex component:h-[36px] component:w-[96px] component:[overflow:hidden] component:[border-radius:7px] component:[border:1px_solid_#c6c6c6]
  component:[&_button]:w-[30px] component:[&_button]:shrink-[0] component:[&_button]:text-[length:14px] component:[&_button]:[background:white]
  component:[&_button:disabled]:[cursor:not-allowed] component:[&_button:disabled]:text-[color:#aaa] component:[&_button:hover:not(:disabled)]:[background:#f1f1f1]
  component:[&_input]:w-[34px] component:[&_input]:min-w-0 component:[&_input]:[appearance:textfield] component:[&_input]:text-center component:[&_input]:text-[length:13px]
  component:[&_input]:[padding:0] component:[&_input]:[border:0_none_currentColor] component:[&_input::-webkit-inner-spin-button]:[appearance:none]
  component:[&_input::-webkit-inner-spin-button]:[margin:0px] component:[&_input::-webkit-outer-spin-button]:[appearance:none]
  component:[&_input::-webkit-outer-spin-button]:[margin:0px] component:max-767:h-[40px] component:max-767:[&_input]:text-[length:16px] override:[.cart-view_&]:flex
  override:[.cart-view_&]:h-[40px] override:[.cart-view_&]:w-[112px] override:[.cart-view_&]:[overflow:hidden] override:[.cart-view_&]:[border-radius:8px]
  override:[.cart-view_&]:[border:1px_solid_var(--cart-border)] override:[.cart-view_&]:[background:var(--cart-card)] override:[.cart-view_&_button]:h-[38px]
  override:[.cart-view_&_button]:w-[36px] override:[.cart-view_&_button]:min-w-[36px] override:[.cart-view_&_button]:shrink-[0]
  override:[.cart-view_&_button]:text-[length:17px] override:[.cart-view_&_button]:text-[color:var(--cart-ink)]
  override:[.cart-view_&_button]:[transition:background-color_180ms,_color_180ms] override:[.cart-view_&_button]:[background:var(--cart-card)]
  override:[.cart-view_&_button:hover:enabled]:text-[color:var(--cart-brand)] override:[.cart-view_&_button:hover:enabled]:[background:var(--cart-surface)]
  override:[.cart-view_&_input]:h-[38px] override:[.cart-view_&_input]:w-[38px] override:[.cart-view_&_input]:min-w-0 override:[.cart-view_&_input]:[appearance:textfield]
  override:[.cart-view_&_input]:text-center override:[.cart-view_&_input]:text-[length:14px] override:[.cart-view_&_input]:text-[color:var(--cart-ink)]
  override:[.cart-view_&_input]:[padding:0] override:[.cart-view_&_input]:[border:0_none_currentColor] override:[.cart-view_&_input]:[background:var(--cart-card)]
  override:[.cart-view_&_input::-webkit-inner-spin-button]:[appearance:none] override:[.cart-view_&_input::-webkit-inner-spin-button]:[margin:0px]
  override:[.cart-view_&_input::-webkit-outer-spin-button]:[appearance:none] override:[.cart-view_&_input::-webkit-outer-spin-button]:[margin:0px]
  override:max-767:[.cart-view_&_input]:text-[length:16px]
`} role="group" aria-label={`Số lượng ${item.productTitle}`}>
    <button type="button" aria-label={`Giảm số lượng ${item.productTitle}`} disabled={disabled || item.quantity <= 1} onClick={() => onUpdate(Math.min(max, item.quantity - 1))}>−</button>
    <input aria-label={`Số lượng ${item.productTitle}`} type="number" inputMode="numeric" min="1" max={max || 1} step="1" value={draft} disabled={disabled}
      onChange={event => setDraft(event.target.value)} onBlur={commit} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); commit(); } }} />
    <button type="button" aria-label={`Tăng số lượng ${item.productTitle}`} disabled={disabled || item.quantity >= max} onClick={() => onUpdate(item.quantity + 1)}>+</button>
  </div>;
}

function CartItem({ item, busy, onUpdate, onRemove }) {
  const issue = cartItemIssue(item);
  const lowStock = item.isAvailable && item.stock > 0 && item.stock <= 5;
  return <li className={`
cart-item
  component:grid component:grid-cols-[minmax(0,_3fr)_minmax(0,_1.18fr)_minmax(0,_1.06fr)_minmax(0,_1.55fr)] component:items-center component:min-h-[144px]
  component:text-[length:13px] component:[line-height:22px] component:[padding:18px_15px_18px_15px] component:[border-radius:12px]
  component:[border:1px_solid_var(--color-line)] component:[gap:12px] component:max-1199:grid-cols-[minmax(0,_2.6fr)_minmax(0,_1.2fr)_96px_minmax(0,_1.35fr)]
  component:max-1199:[gap:10px] component:max-1023:grid-cols-[minmax(0,_2.6fr)_minmax(0,_1fr)_96px_minmax(0,_1.2fr)]
  component:max-767:grid-cols-[minmax(0,_1fr)_minmax(0,_1fr)] component:max-767:gap-y-[18px] component:max-767:gap-x-[12px] component:max-767:[padding:18px_16px_18px_16px]
  override:[.cart-view_&]:grid override:[.cart-view_&]:grid-cols-[var(--cart-columns)] override:[.cart-view_&]:items-center override:[.cart-view_&]:relative
  override:[.cart-view_&]:min-h-[144px] override:[.cart-view_&]:min-w-0 override:[.cart-view_&]:text-[length:14px] override:[.cart-view_&]:[line-height:24px]
  override:[.cart-view_&]:[transition:border-color_180ms] override:[.cart-view_&]:[padding:16px] override:[.cart-view_&]:[border-radius:12px]
  override:[.cart-view_&]:[border:1px_solid_var(--cart-border)] override:[.cart-view_&]:[gap:8px] override:[.cart-view_&]:[background:var(--cart-card)]
  override:[.cart-view_&:focus-within]:[border-color:var(--cart-brand)] override:max-767:[.cart-view_&]:grid-cols-[112px_minmax(0,_1fr)]
  override:max-767:[.cart-view_&]:[padding:16px] override:max-767:[.cart-view_&]:[gap:12px]
`}>
    <div className={`
cart-product
  component:flex component:min-w-0 component:items-center component:[gap:14px] component:max-1199:[gap:10px] component:max-767:[grid-column:1_/_-1]
  component:max-767:[gap:14px] override:[.cart-view_&]:flex override:[.cart-view_&]:min-w-0 override:[.cart-view_&]:items-center override:[.cart-view_&]:[gap:16px]
  override:min-1024-max-1199:[.cart-view_&]:flex-col override:min-1024-max-1199:[.cart-view_&]:items-start override:min-1024-max-1199:[.cart-view_&]:[gap:8px]
  override:max-767:[.cart-view_&]:[display:contents]
`}>
      <CartProductImage key={item.imageUrl} src={item.imageUrl} name={item.productTitle} />
      <div className={`
cart-product-info
  component:min-w-0 component:[&_p]:mt-[8px] component:[&_p]:text-[length:12px] component:[&_p]:text-[color:var(--color-muted)] component:[&_p]:[line-height:20px]
  component:[&_p]:[overflow-wrap:anywhere] override:[.cart-view_&]:min-w-0 override:max-767:[.cart-view_&]:[grid-column:2] override:max-767:[.cart-view_&]:[grid-row:1]
  override:max-767:[.cart-view_&]:pr-[24px]
`}>
        {item.productSlug ? <Link className={`
cart-product-name
  component:text-[length:14px] component:[line-height:22px] component:[font-weight:600] component:[overflow-wrap:anywhere] component:[&:hover]:underline-offset-[3px]
  component:[&:hover]:[text-decoration-line:underline] component:[&:hover]:[text-decoration-style:solid] component:[&:hover]:[text-decoration-color:currentColor]
  component:[&:hover]:[text-decoration-thickness:auto] component:max-1199:text-[length:13px] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:text-[color:var(--cart-ink)] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[font-weight:600]
  override:[.cart-view_&]:[overflow-wrap:anywhere] override:[.cart-view_a&]:text-[color:var(--cart-brand)] override:[.cart-view_a&]:[text-decoration-line:underline]
  override:[.cart-view_a&]:[text-decoration-style:solid] override:[.cart-view_a&]:[text-decoration-color:transparent]
  override:[.cart-view_a&]:[text-decoration-thickness:auto] override:[.cart-view_a&]:underline-offset-[3px]
  override:[.cart-view_a&]:[transition:color_180ms,_text-decoration-color_180ms] override:[.cart-view_a&:hover]:text-[color:var(--cart-brand-hover)]
  override:[.cart-view_a&:hover]:[text-decoration-color:currentColor] override:max-767:[.cart-view_&]:text-[length:14px] override:max-767:[.cart-view_&]:[line-height:22px]
`} to={`${paths.products}/${encodeURIComponent(item.productSlug)}`}>{item.productTitle}</Link> : <span className={`
cart-product-name
  component:text-[length:14px] component:[line-height:22px] component:[font-weight:600] component:[overflow-wrap:anywhere] component:[&:hover]:underline-offset-[3px]
  component:[&:hover]:[text-decoration-line:underline] component:[&:hover]:[text-decoration-style:solid] component:[&:hover]:[text-decoration-color:currentColor]
  component:[&:hover]:[text-decoration-thickness:auto] component:max-1199:text-[length:13px] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:text-[color:var(--cart-ink)] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[font-weight:600]
  override:[.cart-view_&]:[overflow-wrap:anywhere] override:[.cart-view_a&]:text-[color:var(--cart-brand)] override:[.cart-view_a&]:[text-decoration-line:underline]
  override:[.cart-view_a&]:[text-decoration-style:solid] override:[.cart-view_a&]:[text-decoration-color:transparent]
  override:[.cart-view_a&]:[text-decoration-thickness:auto] override:[.cart-view_a&]:underline-offset-[3px]
  override:[.cart-view_a&]:[transition:color_180ms,_text-decoration-color_180ms] override:[.cart-view_a&:hover]:text-[color:var(--cart-brand-hover)]
  override:[.cart-view_a&:hover]:[text-decoration-color:currentColor] override:max-767:[.cart-view_&]:text-[length:14px] override:max-767:[.cart-view_&]:[line-height:22px]
`}>{item.productTitle}</span>}
        <p className={(issue || lowStock ? 'cart-stock cart-item-warning' : 'cart-stock' || '') + " component:[.cart-product-info_&]:mt-[18px] component:max-767:[.cart-product-info_&]:mt-[8px] override:[.cart-view_&]:mt-[8px] override:[.cart-view_&]:text-[length:12px] override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&]:[line-height:20px] override:[.cart-view_&]:[overflow-wrap:anywhere] override:[.cart-view_.cart-product-info_&:where(.cart-item-warning)]:text-[length:12px] override:[.cart-view_.cart-product-info_&:where(.cart-item-warning)]:text-[color:var(--cart-amber)] override:[.cart-view_.cart-product-info_&:where(.cart-item-warning)]:[line-height:20px] override:[.cart-view_&:where(.cart-item-warning)]:text-[length:12px] override:[.cart-view_&:where(.cart-item-warning)]:text-[color:var(--cart-amber)] override:[.cart-view_&:where(.cart-item-warning)]:[line-height:20px] override:max-767:[.cart-view_&]:text-[length:11px] override:max-767:[.cart-view_&]:[line-height:18px] override:[.cart-product-info_&:where(.cart-item-warning)]:text-[length:12px] override:[.cart-product-info_&:where(.cart-item-warning)]:text-[color:#b91c1c] override:[.cart-product-info_&:where(.cart-item-warning)]:[line-height:1.6] override:[&:where(.cart-item-warning)]:text-[length:12px] override:[&:where(.cart-item-warning)]:text-[color:#b91c1c] override:[&:where(.cart-item-warning)]:[line-height:1.6]"}>{issue || `${lowStock ? 'Chỉ còn' : 'Còn'} ${item.stock} sản phẩm`}</p>
      </div>
    </div>
    <div className={`
cart-unit-price
  component:text-[length:12px] component:whitespace-nowrap component:max-767:flex component:max-767:flex-col component:max-767:whitespace-normal component:max-767:[gap:4px]
  override:[.cart-view_&]:min-w-0 override:[.cart-view_&]:[font-family:Arial,_sans-serif] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[overflow-wrap:anywhere] override:[.cart-view_&]:[font-variant-numeric:tabular-nums]
  override:[.cart-view_&]:[text-decoration-line:none] override:[.cart-view_&]:[text-decoration-style:solid] override:[.cart-view_&]:[text-decoration-color:currentColor]
  override:[.cart-view_&]:[text-decoration-thickness:auto] override:[.cart-view_&]:whitespace-normal override:[.cart-view_&]:text-[color:var(--cart-ink)]
  override:min-1024-max-1199:[.cart-view_&]:text-[length:12px] override:max-767:[.cart-view_&]:[grid-column:2] override:max-767:[.cart-view_&]:[grid-row:2]
`}><span className={`
cart-mobile-label
  component:hidden component:max-767:mb-[4px] component:max-767:block component:max-767:text-[length:12px] component:max-767:text-[color:var(--color-muted)]
  component:max-767:[line-height:20px] component:max-767:[font-weight:400] component:max-767:[.cart-line-total_&]:[margin:0px] override:[.cart-view_&]:hidden
  override:max-767:[.cart-view_.cart-line-total_&]:block override:max-767:[.cart-view_.cart-line-total_&]:[font-family:var(--font-sans)]
  override:max-767:[.cart-view_.cart-line-total_&]:text-[color:var(--cart-muted)] override:max-767:[.cart-view_.cart-line-total_&]:text-[length:11px]
  override:max-767:[.cart-view_.cart-line-total_&]:[line-height:18px] override:max-767:[.cart-view_.cart-line-total_&]:[font-weight:400]
`}>Đơn giá</span><span>{money(item.unitPrice)}</span></div>
    <div className={`
cart-item-quantity
  component:max-767:[justify-self:end] override:[.cart-view_&]:[justify-self:center] override:max-767:[.cart-view_&]:[grid-column:1]
  override:max-767:[.cart-view_&]:[grid-row:3] override:max-767:[.cart-view_&]:[justify-self:start]
`}><span className={`
cart-mobile-label
  component:hidden component:max-767:mb-[4px] component:max-767:block component:max-767:text-[length:12px] component:max-767:text-[color:var(--color-muted)]
  component:max-767:[line-height:20px] component:max-767:[font-weight:400] component:max-767:[.cart-line-total_&]:[margin:0px] override:[.cart-view_&]:hidden
  override:max-767:[.cart-view_.cart-line-total_&]:block override:max-767:[.cart-view_.cart-line-total_&]:[font-family:var(--font-sans)]
  override:max-767:[.cart-view_.cart-line-total_&]:text-[color:var(--cart-muted)] override:max-767:[.cart-view_.cart-line-total_&]:text-[length:11px]
  override:max-767:[.cart-view_.cart-line-total_&]:[line-height:18px] override:max-767:[.cart-view_.cart-line-total_&]:[font-weight:400]
`}>Số lượng</span><CartQuantity item={item} busy={busy} onUpdate={quantity => onUpdate(item.productId, quantity)} /></div>
    <div className={`
cart-line-total
  component:flex component:min-h-[100px] component:min-w-0 component:flex-col component:justify-center component:pt-[24px] component:[gap:20px]
  component:[&_strong]:text-[length:13px] component:[&_strong]:whitespace-nowrap component:max-767:[grid-column:1_/_-1] component:max-767:min-h-0 component:max-767:flex-row
  component:max-767:items-center component:max-767:justify-between component:max-767:pt-[12px] component:max-767:[border-top-width:1px]
  component:max-767:[border-top-style:solid] component:max-767:[border-top-color:var(--color-line)] component:max-767:[gap:12px] component:max-767:[&_>_div]:flex
  component:max-767:[&_>_div]:flex-wrap component:max-767:[&_>_div]:items-baseline component:max-767:[&_>_div]:gap-y-[8px] component:max-767:[&_>_div]:gap-x-[16px]
  override:[.cart-view_&]:min-w-0 override:[.cart-view_&]:[font-family:Arial,_sans-serif] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[overflow-wrap:anywhere] override:[.cart-view_&]:[font-variant-numeric:tabular-nums]
  override:[.cart-view_&]:[text-decoration-line:none] override:[.cart-view_&]:[text-decoration-style:solid] override:[.cart-view_&]:[text-decoration-color:currentColor]
  override:[.cart-view_&]:[text-decoration-thickness:auto] override:[.cart-view_&]:block override:[.cart-view_&]:min-h-0 override:[.cart-view_&]:text-right
  override:[.cart-view_&]:[padding:0] override:[.cart-view_&]:[border:0_none_currentColor] override:[.cart-view_&_strong]:text-[length:inherit]
  override:[.cart-view_&_strong]:[font-weight:700] override:min-1024-max-1199:[.cart-view_&]:text-[length:12px] override:max-767:[.cart-view_&]:[grid-column:2]
  override:max-767:[.cart-view_&]:[grid-row:3]
`}><span className={`
cart-mobile-label
  component:hidden component:max-767:mb-[4px] component:max-767:block component:max-767:text-[length:12px] component:max-767:text-[color:var(--color-muted)]
  component:max-767:[line-height:20px] component:max-767:[font-weight:400] component:max-767:[.cart-line-total_&]:[margin:0px] override:[.cart-view_&]:hidden
  override:max-767:[.cart-view_.cart-line-total_&]:block override:max-767:[.cart-view_.cart-line-total_&]:[font-family:var(--font-sans)]
  override:max-767:[.cart-view_.cart-line-total_&]:text-[color:var(--cart-muted)] override:max-767:[.cart-view_.cart-line-total_&]:text-[length:11px]
  override:max-767:[.cart-view_.cart-line-total_&]:[line-height:18px] override:max-767:[.cart-view_.cart-line-total_&]:[font-weight:400]
`}>Thành tiền</span><strong>{money(item.unitPrice * item.quantity)}</strong></div>
    <button type="button" className={`
cart-remove
  component:min-h-[28px] component:self-end component:text-[length:11px] component:underline-offset-[2px] component:[text-decoration-line:underline]
  component:[text-decoration-style:solid] component:[text-decoration-color:currentColor] component:[text-decoration-thickness:auto] component:[&:hover]:text-[color:#b91c1c]
  component:max-767:min-h-[44px] component:max-767:self-center component:max-767:pl-[8px] component:max-767:pr-[8px] component:max-767:text-[length:12px]
  override:[.cart-view_&]:[grid-column:5] override:[.cart-view_&]:grid override:[.cart-view_&]:[grid-row:1] override:[.cart-view_&]:h-[36px]
  override:[.cart-view_&]:min-h-[36px] override:[.cart-view_&]:w-[36px] override:[.cart-view_&]:[align-self:start] override:[.cart-view_&]:place-items-center
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&]:[transition:color_180ms,_background-color_180ms,_border-color_180ms]
  override:[.cart-view_&]:[padding:0] override:[.cart-view_&]:[border-radius:8px] override:[.cart-view_&]:[border:1px_solid_var(--cart-border)]
  override:[.cart-view_&]:[background:var(--cart-card)] override:[.cart-view_&:hover:enabled]:text-[color:var(--cart-red)]
  override:[.cart-view_&:hover:enabled]:[border-color:var(--cart-red)] override:[.cart-view_&:hover:enabled]:[background:var(--cart-red-soft)]
  override:max-767:[.cart-view_&]:absolute override:max-767:[.cart-view_&]:top-[8px] override:max-767:[.cart-view_&]:right-[8px]
`} aria-label={`Xóa ${item.productTitle}`} title={`Xóa ${item.productTitle}`} disabled={busy} onClick={() => onRemove(item.productId)}><CartDetailIcon name="trash" /></button>
    {item.isAvailable && item.stock > 0 && item.quantity >= item.stock && <p className={`
cart-limit-message
  override:[.cart-view_&]:[grid-column:1_/_-1] override:[.cart-view_&]:pt-[8px] override:[.cart-view_&]:text-[length:11px]
  override:[.cart-view_&]:text-[color:var(--cart-amber)] override:[.cart-view_&]:[line-height:20px] override:max-767:[.cart-view_&]:[grid-row:4]
  override:max-767:[.cart-view_&]:pt-0
`} role="status">Đã đạt số lượng tối đa trong kho</p>}
  </li>;
}

export default function CartPage() {
  const navigate = useNavigate();
  const session = useAuthSession();
  const server = useServerCart(session?.token);
  const { cart, status, error, busy } = server;
  const unavailable = cart.items.some(item => cartItemIssue(item));
  useEffect(() => { document.title = 'Giỏ hàng | TECHSTORE'; return () => { document.title = 'TECHSTORE'; }; }, []);
  return <div className={`
store-container cart-page cart-view
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:pt-[24px] component:pb-[44px]
  component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)] component:max-767:pt-[20px] component:max-767:pb-[32px] override:[--cart-brand:#2563eb]
  override:[--cart-brand-hover:#2159d4] override:[--cart-yellow-soft:#fff6cc] override:[--cart-ink:#1f1f1f] override:[--cart-muted:#5f5f5f] override:[--cart-border:#e6e4df]
  override:[--cart-card:#ffffff] override:[--cart-surface:#f7f6f3] override:[--cart-red:#dc2626] override:[--cart-red-soft:#fff5f4] override:[--cart-green:#166534]
  override:[--cart-amber:#9a5b00] override:[--cart-columns:minmax(0,_1fr)_88px_112px_104px_36px] override:pt-[24px] override:pb-[120px] override:text-[color:var(--cart-ink)]
  override:[&_:focus-visible]:[outline:2px_solid_var(--cart-brand)] override:[&_:focus-visible]:[outline-offset:4px] override:[&_button:disabled]:[cursor:not-allowed]
  override:[&_button:disabled]:opacity-[.5] override:max-767:pt-[16px] override:max-767:pb-[80px] override:motion-reduce:[&_*]:[animation-name:none]!
  override:motion-reduce:[&_*]:[animation-duration:0s]! override:motion-reduce:[&_*]:[animation-timing-function:ease]! override:motion-reduce:[&_*]:[animation-delay:0s]!
  override:motion-reduce:[&_*]:[animation-iteration-count:1]! override:motion-reduce:[&_*]:[animation-direction:normal]!
  override:motion-reduce:[&_*]:[animation-fill-mode:none]! override:motion-reduce:[&_*]:[animation-play-state:running]! override:motion-reduce:[&_*]:[transition:none]!
  override:motion-reduce:[&_*::before]:[animation-name:none]! override:motion-reduce:[&_*::before]:[animation-duration:0s]!
  override:motion-reduce:[&_*::before]:[animation-timing-function:ease]! override:motion-reduce:[&_*::before]:[animation-delay:0s]!
  override:motion-reduce:[&_*::before]:[animation-iteration-count:1]! override:motion-reduce:[&_*::before]:[animation-direction:normal]!
  override:motion-reduce:[&_*::before]:[animation-fill-mode:none]! override:motion-reduce:[&_*::before]:[animation-play-state:running]!
  override:motion-reduce:[&_*::before]:[transition:none]!
`}>
    <nav className={`
breadcrumb
  component:flex component:flex-wrap component:text-[length:12px] component:text-[color:var(--color-muted)] component:[line-height:22px] component:[gap:12px]
  component:[&_a:hover]:text-[color:var(--color-brand)] component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[line-height:22px]
  component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&_a]:text-[color:var(--cart-brand)]
  override:[.cart-view_&_a:hover]:text-[color:var(--cart-brand-hover)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:text-[color:var(--co-muted)]
`} aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Giỏ hàng</span></nav>
    <header className={`
cart-heading
  component:mt-[12px] component:[&_h1]:text-[length:26px] component:[&_h1]:[line-height:36px] component:[&_h1]:[font-weight:700] component:[&_h1]:[--tw-tracking:-.5px]
  component:[&_h1]:tracking-[-.5px] component:[&_p]:mt-[8px] component:[&_p]:text-[length:13px] component:[&_p]:text-[color:var(--color-muted)]
  component:[&_p]:[line-height:22px] component:max-767:[&_h1]:text-[length:24px] component:max-767:[&_h1]:[line-height:34px] override:[.cart-view_&]:mt-[16px]
  override:[.cart-view_&_h1]:pl-0 override:[.cart-view_&_h1]:text-[length:28px] override:[.cart-view_&_h1]:text-[color:var(--cart-ink)]
  override:[.cart-view_&_h1]:[line-height:40px] override:[.cart-view_&_h1]:[font-weight:700] override:[.cart-view_&_h1]:[--tw-tracking:-.5px]
  override:[.cart-view_&_h1]:tracking-[-.5px] override:[.cart-view_&_p]:mt-[8px] override:[.cart-view_&_p]:ml-[52px] override:[.cart-view_&_p]:text-[length:13px]
  override:[.cart-view_&_p]:text-[color:var(--cart-muted)] override:[.cart-view_&_p]:[line-height:24px] override:max-767:[.cart-view_&_h1]:text-[length:24px]
  override:max-767:[.cart-view_&_h1]:[line-height:32px] override:[.co-page_&]:mt-[24px] override:[.co-page_&_h1]:pl-0 override:[.co-page_&_h1]:text-[length:28px]
  override:[.co-page_&_h1]:text-[color:var(--co-ink)] override:[.co-page_&_h1]:[line-height:40px] override:[.co-page_&_h1]:[font-weight:700]
  override:[.co-page_&_>_p]:mt-[8px] override:[.co-page_&_>_p]:ml-[52px] override:[.co-page_&_>_p]:text-[length:13px] override:[.co-page_&_>_p]:text-[color:var(--co-muted)]
  override:[.co-page_&_>_p]:[line-height:24px] override:max-767:[.co-page_&_h1]:text-[length:26px] override:max-767:[.co-page_&_h1]:[line-height:36px]
`}><div className="cart-heading-title override:[.cart-view_&]:flex override:[.cart-view_&]:min-w-0 override:[.cart-view_&]:items-center override:[.cart-view_&]:[gap:12px]">
      <button type="button" className={`
cart-back
  override:[.cart-view_&]:grid override:[.cart-view_&]:h-[40px] override:[.cart-view_&]:w-[40px] override:[.cart-view_&]:shrink-[0]
  override:[.cart-view_&]:place-items-center override:[.cart-view_&]:text-[color:#000] override:[.cart-view_&]:[transition:color_180ms] override:[.cart-view_&]:[padding:0]
  override:[.cart-view_&]:[border-radius:8px] override:[.cart-view_&]:[border:0_none_currentColor] override:[.cart-view_&]:[background:transparent]
  override:[.cart-view_&:hover]:text-[color:var(--cart-muted)]
`} aria-label="Quay lại" title="Quay lại" onClick={() => {
        if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
        else navigate(paths.products);
      }}><StoreIcon name="arrow" size={20} /></button>
      <h1 id="cart-title">Giỏ hàng của bạn</h1>
    </div>{session && status === 'ready'
      ? cart.items.length > 0 && <p>{cart.totalQuantity} sản phẩm trong giỏ</p>
      : <p>Kiểm tra lựa chọn trước khi đặt hàng</p>}</header>
    {!session ? <section className={`
cart-empty
  component:mt-[24px] component:flex component:min-h-[190px] component:items-center component:[padding:28px] component:[border-radius:12px]
  component:[border:1px_solid_var(--color-line)] component:[gap:28px] component:[background:#f7f7f7] component:[&_>_div]:min-w-0 component:[&_>_div]:flex-[1]
  component:[&_h2]:text-[length:22px] component:[&_h2]:[line-height:32px] component:[&_h2]:[font-weight:700] component:[&_p]:mt-[10px] component:[&_p]:text-[length:13px]
  component:[&_p]:text-[color:var(--color-muted)] component:[&_p]:[line-height:22px] component:max-1023:flex-wrap component:max-767:flex-col component:max-767:text-center
  component:max-767:[padding:28px_20px_28px_20px] component:max-767:[gap:20px] component:max-767:[&_h2]:text-[length:20px] component:max-767:[&_h2]:[line-height:28px]
  override:[.cart-view_&]:flex override:[.cart-view_&]:min-h-[50vh] override:[.cart-view_&]:w-[min(100%,_480px)] override:[.cart-view_&]:flex-col
  override:[.cart-view_&]:items-center override:[.cart-view_&]:justify-center override:[.cart-view_&]:text-center override:[.cart-view_&]:[padding:32px_16px_32px_16px]
  override:[.cart-view_&]:[margin:24px_auto_0_auto] override:[.cart-view_&]:[border-radius:0] override:[.cart-view_&]:[border:0_none_currentColor]
  override:[.cart-view_&]:[gap:24px] override:[.cart-view_&]:[background:var(--cart-card)] override:[.cart-view_&_>_div]:flex-[0_1_auto]
  override:[.cart-view_&_h2]:text-[length:24px] override:[.cart-view_&_h2]:text-[color:var(--cart-ink)] override:[.cart-view_&_h2]:[line-height:32px]
  override:[.cart-view_&_h2]:[font-weight:700] override:[.cart-view_&_h2]:[--tw-tracking:-.4px] override:[.cart-view_&_h2]:tracking-[-.4px]
  override:[.cart-view_&_p]:mt-[12px] override:[.cart-view_&_p]:text-[length:14px] override:[.cart-view_&_p]:text-[color:var(--cart-muted)]
  override:[.cart-view_&_p]:[line-height:24px] override:max-767:[.cart-view_&_h2]:text-[length:22px] override:max-767:[.cart-view_&_h2]:[line-height:30px]
  override:[.co-page_&]:flex override:[.co-page_&]:min-h-[50vh] override:[.co-page_&]:flex-col override:[.co-page_&]:justify-center override:[.co-page_&]:items-center
  override:[.co-page_&]:text-center override:[.co-page_&]:[padding:32px_24px_32px_24px] override:[.co-page_&]:[border:0_none_currentColor] override:[.co-page_&]:[gap:24px]
  override:[.co-page_&]:[background:var(--co-card)] override:[.co-page_&_>_div]:max-w-[52ch] override:[.co-page_&_>_div]:flex-[0_1_auto]
  override:[.co-page_&_h1]:text-[length:24px] override:[.co-page_&_h1]:[line-height:32px] override:[.co-page_&_h1]:[font-weight:650]
  override:[.co-page_&_h2]:text-[length:24px] override:[.co-page_&_h2]:[line-height:32px] override:[.co-page_&_h2]:[font-weight:650]
  override:[.co-page_&_p]:text-[length:14px] override:[.co-page_&_p]:text-[color:var(--co-muted)] override:[.co-page_&_p]:[line-height:24px]
`}><span className={`
cart-empty-icon
  override:[.cart-view_&]:grid override:[.cart-view_&]:h-[104px] override:[.cart-view_&]:w-[104px] override:[.cart-view_&]:shrink-[0]
  override:[.cart-view_&]:place-items-center override:[.cart-view_&]:text-[color:var(--cart-brand)] override:[.cart-view_&]:[border-radius:50%]
  override:[.cart-view_&]:[background:var(--cart-yellow-soft)]
`}><StoreIcon name="cart" size={48} /></span><div><h2>Đăng nhập để xem giỏ hàng</h2><p>Giỏ hàng được lưu theo tài khoản của bạn.</p></div><Link className={`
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
`} to={paths.login} state={{ returnTo: paths.cart }}>Đăng nhập</Link></section>
      : status === 'loading' ? <CartLoading />
      : status === 'error' ? <section className={`
cart-empty
  component:mt-[24px] component:flex component:min-h-[190px] component:items-center component:[padding:28px] component:[border-radius:12px]
  component:[border:1px_solid_var(--color-line)] component:[gap:28px] component:[background:#f7f7f7] component:[&_>_div]:min-w-0 component:[&_>_div]:flex-[1]
  component:[&_h2]:text-[length:22px] component:[&_h2]:[line-height:32px] component:[&_h2]:[font-weight:700] component:[&_p]:mt-[10px] component:[&_p]:text-[length:13px]
  component:[&_p]:text-[color:var(--color-muted)] component:[&_p]:[line-height:22px] component:max-1023:flex-wrap component:max-767:flex-col component:max-767:text-center
  component:max-767:[padding:28px_20px_28px_20px] component:max-767:[gap:20px] component:max-767:[&_h2]:text-[length:20px] component:max-767:[&_h2]:[line-height:28px]
  override:[.cart-view_&]:flex override:[.cart-view_&]:min-h-[50vh] override:[.cart-view_&]:w-[min(100%,_480px)] override:[.cart-view_&]:flex-col
  override:[.cart-view_&]:items-center override:[.cart-view_&]:justify-center override:[.cart-view_&]:text-center override:[.cart-view_&]:[padding:32px_16px_32px_16px]
  override:[.cart-view_&]:[margin:24px_auto_0_auto] override:[.cart-view_&]:[border-radius:0] override:[.cart-view_&]:[border:0_none_currentColor]
  override:[.cart-view_&]:[gap:24px] override:[.cart-view_&]:[background:var(--cart-card)] override:[.cart-view_&_>_div]:flex-[0_1_auto]
  override:[.cart-view_&_h2]:text-[length:24px] override:[.cart-view_&_h2]:text-[color:var(--cart-ink)] override:[.cart-view_&_h2]:[line-height:32px]
  override:[.cart-view_&_h2]:[font-weight:700] override:[.cart-view_&_h2]:[--tw-tracking:-.4px] override:[.cart-view_&_h2]:tracking-[-.4px]
  override:[.cart-view_&_p]:mt-[12px] override:[.cart-view_&_p]:text-[length:14px] override:[.cart-view_&_p]:text-[color:var(--cart-muted)]
  override:[.cart-view_&_p]:[line-height:24px] override:max-767:[.cart-view_&_h2]:text-[length:22px] override:max-767:[.cart-view_&_h2]:[line-height:30px]
  override:[.co-page_&]:flex override:[.co-page_&]:min-h-[50vh] override:[.co-page_&]:flex-col override:[.co-page_&]:justify-center override:[.co-page_&]:items-center
  override:[.co-page_&]:text-center override:[.co-page_&]:[padding:32px_24px_32px_24px] override:[.co-page_&]:[border:0_none_currentColor] override:[.co-page_&]:[gap:24px]
  override:[.co-page_&]:[background:var(--co-card)] override:[.co-page_&_>_div]:max-w-[52ch] override:[.co-page_&_>_div]:flex-[0_1_auto]
  override:[.co-page_&_h1]:text-[length:24px] override:[.co-page_&_h1]:[line-height:32px] override:[.co-page_&_h1]:[font-weight:650]
  override:[.co-page_&_h2]:text-[length:24px] override:[.co-page_&_h2]:[line-height:32px] override:[.co-page_&_h2]:[font-weight:650]
  override:[.co-page_&_p]:text-[length:14px] override:[.co-page_&_p]:text-[color:var(--co-muted)] override:[.co-page_&_p]:[line-height:24px]
`}><div><h2>Chưa tải được giỏ hàng</h2><p role="alert">{error}</p></div><button className={`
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
`} onClick={server.reload}>Thử lại</button></section>
      : cart.items.length === 0 ? <section className={`
cart-empty
  component:mt-[24px] component:flex component:min-h-[190px] component:items-center component:[padding:28px] component:[border-radius:12px]
  component:[border:1px_solid_var(--color-line)] component:[gap:28px] component:[background:#f7f7f7] component:[&_>_div]:min-w-0 component:[&_>_div]:flex-[1]
  component:[&_h2]:text-[length:22px] component:[&_h2]:[line-height:32px] component:[&_h2]:[font-weight:700] component:[&_p]:mt-[10px] component:[&_p]:text-[length:13px]
  component:[&_p]:text-[color:var(--color-muted)] component:[&_p]:[line-height:22px] component:max-1023:flex-wrap component:max-767:flex-col component:max-767:text-center
  component:max-767:[padding:28px_20px_28px_20px] component:max-767:[gap:20px] component:max-767:[&_h2]:text-[length:20px] component:max-767:[&_h2]:[line-height:28px]
  override:[.cart-view_&]:flex override:[.cart-view_&]:min-h-[50vh] override:[.cart-view_&]:w-[min(100%,_480px)] override:[.cart-view_&]:flex-col
  override:[.cart-view_&]:items-center override:[.cart-view_&]:justify-center override:[.cart-view_&]:text-center override:[.cart-view_&]:[padding:32px_16px_32px_16px]
  override:[.cart-view_&]:[margin:24px_auto_0_auto] override:[.cart-view_&]:[border-radius:0] override:[.cart-view_&]:[border:0_none_currentColor]
  override:[.cart-view_&]:[gap:24px] override:[.cart-view_&]:[background:var(--cart-card)] override:[.cart-view_&_>_div]:flex-[0_1_auto]
  override:[.cart-view_&_h2]:text-[length:24px] override:[.cart-view_&_h2]:text-[color:var(--cart-ink)] override:[.cart-view_&_h2]:[line-height:32px]
  override:[.cart-view_&_h2]:[font-weight:700] override:[.cart-view_&_h2]:[--tw-tracking:-.4px] override:[.cart-view_&_h2]:tracking-[-.4px]
  override:[.cart-view_&_p]:mt-[12px] override:[.cart-view_&_p]:text-[length:14px] override:[.cart-view_&_p]:text-[color:var(--cart-muted)]
  override:[.cart-view_&_p]:[line-height:24px] override:max-767:[.cart-view_&_h2]:text-[length:22px] override:max-767:[.cart-view_&_h2]:[line-height:30px]
  override:[.co-page_&]:flex override:[.co-page_&]:min-h-[50vh] override:[.co-page_&]:flex-col override:[.co-page_&]:justify-center override:[.co-page_&]:items-center
  override:[.co-page_&]:text-center override:[.co-page_&]:[padding:32px_24px_32px_24px] override:[.co-page_&]:[border:0_none_currentColor] override:[.co-page_&]:[gap:24px]
  override:[.co-page_&]:[background:var(--co-card)] override:[.co-page_&_>_div]:max-w-[52ch] override:[.co-page_&_>_div]:flex-[0_1_auto]
  override:[.co-page_&_h1]:text-[length:24px] override:[.co-page_&_h1]:[line-height:32px] override:[.co-page_&_h1]:[font-weight:650]
  override:[.co-page_&_h2]:text-[length:24px] override:[.co-page_&_h2]:[line-height:32px] override:[.co-page_&_h2]:[font-weight:650]
  override:[.co-page_&_p]:text-[length:14px] override:[.co-page_&_p]:text-[color:var(--co-muted)] override:[.co-page_&_p]:[line-height:24px]
`}><span className={`
cart-empty-icon
  override:[.cart-view_&]:grid override:[.cart-view_&]:h-[104px] override:[.cart-view_&]:w-[104px] override:[.cart-view_&]:shrink-[0]
  override:[.cart-view_&]:place-items-center override:[.cart-view_&]:text-[color:var(--cart-brand)] override:[.cart-view_&]:[border-radius:50%]
  override:[.cart-view_&]:[background:var(--cart-yellow-soft)]
`}><StoreIcon name="cart" size={48} /></span><div><h2>Giỏ hàng của bạn đang trống</h2><p>Khám phá và chọn sản phẩm bạn yêu thích.</p></div>
        <nav className={`
cart-empty-categories
  override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap override:[.cart-view_&]:items-center override:[.cart-view_&]:justify-center
  override:[.cart-view_&]:gap-y-[8px] override:[.cart-view_&]:gap-x-[24px] override:[.cart-view_&_a]:inline-flex override:[.cart-view_&_a]:min-h-[36px]
  override:[.cart-view_&_a]:items-center override:[.cart-view_&_a]:text-[length:12px] override:[.cart-view_&_a]:text-[color:var(--cart-brand)]
  override:[.cart-view_&_a]:[line-height:20px] override:[.cart-view_&_a]:underline-offset-[3px] override:[.cart-view_&_a:hover]:text-[color:var(--cart-brand-hover)]
  override:[.cart-view_&_a:hover]:[text-decoration-line:underline] override:[.cart-view_&_a:hover]:[text-decoration-style:solid]
  override:[.cart-view_&_a:hover]:[text-decoration-color:currentColor] override:[.cart-view_&_a:hover]:[text-decoration-thickness:auto]
`} aria-label="Khám phá danh mục">{categories.slice(0, 3).map(category => <Link key={category.slug} to={categoryPath(category.slug)}>{category.label}</Link>)}</nav>
      </section>
      : <>
        {error && <div className={`
cart-error
  component:mt-[16px] component:[line-height:22px] component:text-[color:#991b1b] component:[padding:12px] component:[border-radius:8px] component:[border:1px_solid_#fecaca]
  component:[background:#fef2f2] override:[.cart-view_&]:mt-[24px] override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap override:[.cart-view_&]:items-center
  override:[.cart-view_&]:gap-y-[8px] override:[.cart-view_&]:gap-x-[16px] override:[.cart-view_&]:[border-top-width:1px]
  override:[.cart-view_&]:[border-top-color:var(--cart-border)] override:[.cart-view_&]:[border-right-width:1px]
  override:[.cart-view_&]:[border-right-color:var(--cart-border)] override:[.cart-view_&]:[border-bottom-width:1px]
  override:[.cart-view_&]:[border-bottom-color:var(--cart-border)] override:[.cart-view_&]:[border-left-width:3px]
  override:[.cart-view_&]:[border-left-color:var(--cart-red)] override:[.cart-view_&]:text-[length:13px] override:[.cart-view_&]:text-[color:#b91c1c]
  override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[padding:16px] override:[.cart-view_&]:[border-radius:8px] override:[.cart-view_&]:[border-style:solid]
  override:[.cart-view_&]:[background:var(--cart-card)] override:[.co-page_&]:mt-[16px] override:[.co-page_&]:[border-top-width:1px]
  override:[.co-page_&]:[border-top-color:var(--co-border)] override:[.co-page_&]:[border-right-width:1px] override:[.co-page_&]:[border-right-color:var(--co-border)]
  override:[.co-page_&]:[border-bottom-width:1px] override:[.co-page_&]:[border-bottom-color:var(--co-border)] override:[.co-page_&]:[border-left-width:3px]
  override:[.co-page_&]:[border-left-color:var(--co-error)] override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:text-[color:var(--co-error)]
  override:[.co-page_&]:[line-height:22px] override:[.co-page_&]:[overflow-wrap:anywhere] override:[.co-page_&]:[padding:16px] override:[.co-page_&]:[border-radius:8px]
  override:[.co-page_&]:[border-style:solid] override:[.co-page_&]:[background:var(--co-card)]
`} role="alert"><p>{error}</p><button type="button" className={`
view-all
  component:inline-flex component:min-h-[36px] component:items-center component:text-[length:12px] component:text-[color:var(--color-ink)] component:[font-weight:500]
  component:whitespace-nowrap component:[gap:8px] component:[&:hover]:text-[color:var(--color-brand)] component:[&:hover]:underline-offset-[4px]
  component:[&:hover]:[text-decoration-line:underline] component:[&:hover]:[text-decoration-style:solid] component:[&:hover]:[text-decoration-color:currentColor]
  component:[&:hover]:[text-decoration-thickness:auto] component:max-767:[.section-heading_&]:min-h-[26px] component:max-767:[.section-heading_&]:text-[length:11px]
  component:max-767:[.section-heading_&]:[gap:4px] component:[.home-page-after-hero_&]:text-[color:#565650] component:[.home-page-after-hero_&:hover]:text-[color:#202020]
  override:[.cart-view_.cart-error_&]:text-[color:var(--cart-brand)] override:[.co-page_.co-summary-heading_&]:min-h-[32px]
  override:[.co-page_.co-summary-heading_&]:text-[length:12px] override:[.co-page_.co-summary-heading_&]:text-[color:var(--co-brand)]
  override:[.co-page_.co-summary-heading_&]:[line-height:20px]
`} disabled={busy} onClick={server.reload}>Tải lại giỏ hàng</button></div>}
        <div className={`
cart-layout
  component:mt-[24px] component:grid component:grid-cols-[minmax(0,_1fr)_376px] component:[align-items:start] component:[gap:24px]
  component:max-1199:grid-cols-[minmax(0,_1fr)_330px] component:max-1023:grid-cols-[minmax(0,_1fr)] override:[.cart-view_&]:mt-[24px] override:[.cart-view_&]:grid
  override:[.cart-view_&]:grid-cols-[minmax(0,_1fr)_360px] override:[.cart-view_&]:[align-items:start] override:[.cart-view_&]:[gap:24px]
  override:max-1023:[.cart-view_&]:grid-cols-[minmax(0,_1fr)]
`} aria-busy={busy}>
          <section className="cart-products component:min-w-0 override:[.cart-view_&]:min-w-0" aria-label="Sản phẩm trong giỏ hàng"><div className={`
cart-list-header
  component:grid component:grid-cols-[minmax(0,_3fr)_minmax(0,_1.18fr)_minmax(0,_1.06fr)_minmax(0,_1.55fr)] component:items-center component:min-h-[42px]
  component:text-[length:10px] component:text-[color:var(--color-muted)] component:[line-height:18px] component:[font-weight:600] component:[padding:12px_16px_12px_16px]
  component:[border-radius:8px] component:[gap:12px] component:[background:#f7f7f7] component:max-1199:grid-cols-[minmax(0,_2.6fr)_minmax(0,_1.2fr)_96px_minmax(0,_1.35fr)]
  component:max-1199:[gap:10px] component:max-1023:grid-cols-[minmax(0,_2.6fr)_minmax(0,_1fr)_96px_minmax(0,_1.2fr)] component:max-767:hidden override:[.cart-view_&]:grid
  override:[.cart-view_&]:grid-cols-[var(--cart-columns)] override:[.cart-view_&]:items-center override:[.cart-view_&]:[border-top-color:transparent]
  override:[.cart-view_&]:[border-right-color:transparent] override:[.cart-view_&]:[border-bottom-color:var(--cart-border)]
  override:[.cart-view_&]:[border-left-color:transparent] override:[.cart-view_&]:min-h-[40px] override:[.cart-view_&]:text-[length:10px]
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&]:[line-height:16px] override:[.cart-view_&]:[font-weight:600]
  override:[.cart-view_&]:[--tw-tracking:.3px] override:[.cart-view_&]:tracking-[.3px] override:[.cart-view_&]:[padding:8px_16px_8px_16px]
  override:[.cart-view_&]:[border-radius:0] override:[.cart-view_&]:[border-width:1px] override:[.cart-view_&]:[border-style:solid] override:[.cart-view_&]:[gap:8px]
  override:[.cart-view_&]:[background:transparent] override:[.cart-view_&_>_span:nth-child(3)]:text-center override:[.cart-view_&_>_span:nth-child(4)]:text-right
  override:max-767:[.cart-view_&]:hidden
`} aria-hidden="true"><span>SẢN PHẨM</span><span>ĐƠN GIÁ</span><span>SỐ LƯỢNG</span><span>THÀNH TIỀN</span><span /></div>
            <ul className={`
cart-items
  component:mt-[16px] component:grid component:[gap:16px] component:max-767:mt-0 override:[.cart-view_&]:mt-[16px] override:[.cart-view_&]:grid
  override:[.cart-view_&]:[gap:16px] override:max-767:[.cart-view_&]:mt-0
`}>{cart.items.map(item => <CartItem key={item.productId} item={item} busy={busy} onUpdate={server.updateQuantity} onRemove={server.removeItem} />)}</ul>
            <CartBenefits />
          </section>
          <aside className={`
cart-summary
  component:min-w-0 component:[padding:22px_23px_16px_23px] component:[border-radius:12px] component:[border:1px_solid_var(--color-line)] component:[background:#f7f7f7]
  component:[&_h2]:text-[length:18px] component:[&_h2]:[line-height:28px] component:[&_h2]:[font-weight:700] component:max-1199:pl-[18px] component:max-1199:pr-[18px]
  component:max-1023:w-full override:[.cart-view_&]:sticky override:[.cart-view_&]:top-[81px] override:[.cart-view_&]:min-w-0 override:[.cart-view_&]:[padding:24px]
  override:[.cart-view_&]:[border-radius:12px] override:[.cart-view_&]:[border:1px_solid_var(--cart-border)] override:[.cart-view_&]:[background:var(--cart-card)]
  override:[.cart-view_&_h2]:text-[length:20px] override:[.cart-view_&_h2]:text-[color:var(--cart-ink)] override:[.cart-view_&_h2]:[line-height:28px]
  override:[.cart-view_&_h2]:[font-weight:700] override:max-1023:[.cart-view_&]:static override:max-767:[.cart-view_&]:[padding:24px]
`} aria-labelledby="cart-summary-title"><h2 id="cart-summary-title">Tóm tắt đơn hàng</h2>
            <div className={`
cart-summary-row cart-subtotal
  component:flex component:flex-wrap component:items-baseline component:justify-between component:gap-y-[8px] component:gap-x-[12px] component:text-[length:13px]
  component:[line-height:22px] component:mt-[26px] component:[&_>_span]:text-[color:#626262] override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap
  override:[.cart-view_&]:items-baseline override:[.cart-view_&]:justify-between override:[.cart-view_&]:gap-y-[8px] override:[.cart-view_&]:gap-x-[16px]
  override:[.cart-view_&]:text-[length:13px] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:mt-[24px]
  override:[.cart-view_&_>_span]:text-[color:var(--cart-muted)] override:[.cart-view_&_strong]:[font-family:Arial,_sans-serif]
  override:[.cart-view_&_strong]:[overflow-wrap:anywhere] override:[.cart-view_&_strong]:[font-variant-numeric:tabular-nums]
  override:[.cart-view_&_strong]:[text-decoration-line:none] override:[.cart-view_&_strong]:[text-decoration-style:solid]
  override:[.cart-view_&_strong]:[text-decoration-color:currentColor] override:[.cart-view_&_strong]:[text-decoration-thickness:auto] override:[.co-page_&]:flex
  override:[.co-page_&]:flex-wrap override:[.co-page_&]:items-baseline override:[.co-page_&]:justify-between override:[.co-page_&]:gap-y-[8px]
  override:[.co-page_&]:gap-x-[16px] override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:mt-0
  override:[.co-page_&_>_span]:text-[color:var(--co-muted)] override:[.co-page_&_strong]:[font-family:Arial,_sans-serif]
  override:[.co-page_&_strong]:[overflow-wrap:anywhere] override:[.co-page_&_strong]:[font-variant-numeric:tabular-nums]
`}><span>Tạm tính ({cart.totalQuantity} sản phẩm)</span><strong>{money(cart.totalAmount)}</strong></div>
            <div className={`
cart-summary-row cart-shipping
  component:flex component:flex-wrap component:items-baseline component:justify-between component:gap-y-[8px] component:gap-x-[12px] component:text-[length:13px]
  component:[line-height:22px] component:mt-[16px] component:[&_>_span]:text-[color:#626262] override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap
  override:[.cart-view_&]:items-baseline override:[.cart-view_&]:justify-between override:[.cart-view_&]:gap-y-[8px] override:[.cart-view_&]:gap-x-[16px]
  override:[.cart-view_&]:text-[length:13px] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:mt-[16px]
  override:[.cart-view_&_>_span]:text-[color:var(--cart-muted)] override:[.cart-view_&_strong]:[font-family:Arial,_sans-serif]
  override:[.cart-view_&_strong]:[overflow-wrap:anywhere] override:[.cart-view_&_strong]:[font-variant-numeric:tabular-nums]
  override:[.cart-view_&_strong]:[text-decoration-line:none] override:[.cart-view_&_strong]:[text-decoration-style:solid]
  override:[.cart-view_&_strong]:[text-decoration-color:currentColor] override:[.cart-view_&_strong]:[text-decoration-thickness:auto]
  override:[.cart-view_&_strong]:[font-weight:600] override:[.cart-view_&_strong]:text-[color:var(--cart-green)] override:[.co-page_&]:flex override:[.co-page_&]:flex-wrap
  override:[.co-page_&]:items-baseline override:[.co-page_&]:justify-between override:[.co-page_&]:gap-y-[8px] override:[.co-page_&]:gap-x-[16px]
  override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:mt-[16px] override:[.co-page_&_>_span]:text-[color:var(--co-muted)]
  override:[.co-page_&_strong]:[font-family:Arial,_sans-serif] override:[.co-page_&_strong]:[overflow-wrap:anywhere]
  override:[.co-page_&_strong]:[font-variant-numeric:tabular-nums] override:[.co-page_&_strong]:[font-weight:600] override:[.co-page_&_strong]:text-[color:var(--co-green)]
`}><span>Phí vận chuyển</span><strong>Miễn phí</strong></div>
            <div className={`
cart-promo
  override:[.cart-view_&]:mt-[24px] override:[.cart-view_&_>_p]:mt-[8px] override:[.cart-view_&_>_p]:text-[length:11px]
  override:[.cart-view_&_>_p]:text-[color:var(--cart-muted)] override:[.cart-view_&_>_p]:[line-height:18px]
`}>
              <div className={`
cart-promo-heading
  override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap override:[.cart-view_&]:items-center override:[.cart-view_&]:[gap:8px]
  override:[.cart-view_&_label]:text-[length:13px] override:[.cart-view_&_label]:text-[color:var(--cart-ink)] override:[.cart-view_&_label]:[line-height:24px]
  override:[.cart-view_&_label]:[font-weight:600] override:[.cart-view_&_>_span]:text-[length:10px] override:[.cart-view_&_>_span]:text-[color:var(--cart-muted)]
  override:[.cart-view_&_>_span]:[line-height:16px] override:[.cart-view_&_>_span]:[padding:2px_6px_2px_6px] override:[.cart-view_&_>_span]:[border-radius:6px]
  override:[.cart-view_&_>_span]:[border:1px_solid_var(--cart-border)] override:[.cart-view_&_>_span]:[background:var(--cart-surface)]
`}><label htmlFor="cart-discount-code">Mã giảm giá</label><span>Đang phát triển</span></div>
              <div className={`
cart-promo-controls
  override:[.cart-view_&]:mt-[8px] override:[.cart-view_&]:flex override:[.cart-view_&]:[gap:8px] override:[.cart-view_&_input]:h-[44px] override:[.cart-view_&_input]:w-full
  override:[.cart-view_&_input]:min-w-0 override:[.cart-view_&_input]:text-[length:13px] override:[.cart-view_&_input]:text-[color:var(--cart-ink)]
  override:[.cart-view_&_input]:[line-height:22px] override:[.cart-view_&_input]:[padding:10px_12px_10px_12px] override:[.cart-view_&_input]:[border-radius:8px]
  override:[.cart-view_&_input]:[border:1px_solid_var(--cart-border)] override:[.cart-view_&_input]:[background:var(--cart-card)]
  override:[.cart-view_&_input::placeholder]:text-[color:var(--cart-muted)] override:[.cart-view_&_button]:min-h-[44px] override:[.cart-view_&_button]:shrink-[0]
  override:[.cart-view_&_button]:text-[length:12px] override:[.cart-view_&_button]:text-[color:var(--cart-muted)] override:[.cart-view_&_button]:[line-height:22px]
  override:[.cart-view_&_button]:[padding:10px_12px_10px_12px] override:[.cart-view_&_button]:[border-radius:8px]
  override:[.cart-view_&_button]:[border:1px_solid_var(--cart-border)] override:[.cart-view_&_button]:[background:var(--cart-surface)]
  override:max-767:[.cart-view_&_input]:text-[length:16px]
`}><input id="cart-discount-code" type="text" placeholder="Nhập mã giảm giá" autoComplete="off" aria-describedby="cart-discount-note" /><button type="button" disabled title="Tính năng đang phát triển">Áp dụng</button></div>
              <p id="cart-discount-note">Tính năng đang phát triển, mã chưa được áp dụng vào đơn hàng.</p>
            </div>
            <div className={`
cart-summary-row cart-total
  component:flex component:flex-wrap component:items-baseline component:justify-between component:gap-y-[8px] component:gap-x-[12px] component:text-[length:14px]
  component:[line-height:22px] component:mt-[22px] component:pt-[22px] component:[border-top-width:1px] component:[border-top-style:solid]
  component:[border-top-color:#d6d6d6] component:[font-weight:600] component:[&_>_span]:text-[color:#626262] component:[&_strong]:text-[length:18px]
  component:[&_strong]:[line-height:26px] override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap override:[.cart-view_&]:items-baseline
  override:[.cart-view_&]:justify-between override:[.cart-view_&]:gap-y-[8px] override:[.cart-view_&]:gap-x-[16px] override:[.cart-view_&]:text-[length:13px]
  override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:mt-[24px] override:[.cart-view_&]:pt-[24px] override:[.cart-view_&]:[border-top-width:1px]
  override:[.cart-view_&]:[border-top-style:solid] override:[.cart-view_&]:[border-top-color:var(--cart-border)] override:[.cart-view_&_>_span]:text-[color:var(--cart-ink)]
  override:[.cart-view_&_>_span]:[font-weight:600] override:[.cart-view_&_strong]:[font-family:Arial,_sans-serif] override:[.cart-view_&_strong]:[overflow-wrap:anywhere]
  override:[.cart-view_&_strong]:[font-variant-numeric:tabular-nums] override:[.cart-view_&_strong]:[text-decoration-line:none]
  override:[.cart-view_&_strong]:[text-decoration-style:solid] override:[.cart-view_&_strong]:[text-decoration-color:currentColor]
  override:[.cart-view_&_strong]:[text-decoration-thickness:auto] override:[.cart-view_&_strong]:text-[length:24px]
  override:[.cart-view_&_strong]:text-[color:var(--cart-red)] override:[.cart-view_&_strong]:[line-height:32px] override:[.cart-view_&_strong]:[font-weight:700]
  override:[.co-page_&]:flex override:[.co-page_&]:flex-wrap override:[.co-page_&]:items-baseline override:[.co-page_&]:justify-between override:[.co-page_&]:gap-y-[8px]
  override:[.co-page_&]:gap-x-[16px] override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:mt-[24px]
  override:[.co-page_&]:pt-[24px] override:[.co-page_&]:[border-top-width:1px] override:[.co-page_&]:[border-top-style:solid]
  override:[.co-page_&]:[border-top-color:var(--co-border)] override:[.co-page_&_>_span]:text-[color:var(--co-ink)] override:[.co-page_&_>_span]:[font-weight:600]
  override:[.co-page_&_strong]:[font-family:Arial,_sans-serif] override:[.co-page_&_strong]:[overflow-wrap:anywhere]
  override:[.co-page_&_strong]:[font-variant-numeric:tabular-nums] override:[.co-page_&_strong]:text-[length:24px] override:[.co-page_&_strong]:text-[color:var(--co-red)]
  override:[.co-page_&_strong]:[line-height:32px] override:[.co-page_&_strong]:[font-weight:700]
`} aria-live="polite"><span>Tổng thanh toán</span><strong>{money(cart.totalAmount)}</strong></div>
            <CartCheckoutAction disabled={busy || unavailable} />
            {unavailable && <p className={`
cart-item-warning mt-3
  override:[.cart-view_.cart-product-info_&]:text-[length:12px] override:[.cart-view_.cart-product-info_&]:text-[color:var(--cart-amber)]
  override:[.cart-view_.cart-product-info_&]:[line-height:20px] override:[.cart-view_&]:text-[length:12px] override:[.cart-view_&]:text-[color:var(--cart-amber)]
  override:[.cart-view_&]:[line-height:20px] override:[.cart-product-info_&]:text-[length:12px] override:[.cart-product-info_&]:text-[color:#b91c1c]
  override:[.cart-product-info_&]:[line-height:1.6] override:text-[length:12px] override:text-[color:#b91c1c] override:[line-height:1.6]
`} role="alert">Vui lòng xóa sản phẩm không còn bán hoặc điều chỉnh số lượng trước khi đặt hàng.</p>}
            <p className={`
cart-summary-note
  component:mt-[12px] component:text-[length:11px] component:text-[color:var(--color-muted)] component:[line-height:18px] override:[.cart-view_&]:mt-[16px]
  override:[.cart-view_&]:flex override:[.cart-view_&]:items-start override:[.cart-view_&]:text-[length:11px] override:[.cart-view_&]:text-[color:var(--cart-muted)]
  override:[.cart-view_&]:[line-height:20px] override:[.cart-view_&]:[gap:8px] override:[.co-page_&]:mt-[12px] override:[.co-page_&]:text-[length:11px]
  override:[.co-page_&]:text-[color:var(--co-muted)] override:[.co-page_&]:[line-height:20px]
`}><CartDetailIcon name="payment" /><span>Thanh toán khi nhận hàng (COD). Giá và tồn kho được kiểm tra lại khi đặt hàng.</span></p>
          </aside>
        </div>
        <div className={`
cart-mobile-checkout
  override:[.cart-view_&]:hidden override:max-767:[.cart-view_&]:sticky override:max-767:[.cart-view_&]:bottom-0 override:max-767:[.cart-view_&]:z-[10]
  override:max-767:[.cart-view_&]:mt-[24px] override:max-767:[.cart-view_&]:grid override:max-767:[.cart-view_&]:grid-cols-[minmax(0,_1fr)_minmax(0,_1.1fr)]
  override:max-767:[.cart-view_&]:items-center override:max-767:[.cart-view_&]:[box-shadow:0_-1px_2px_rgba(0,_0,_0,_.06)]
  override:max-767:[.cart-view_&]:[border-top-width:1px] override:max-767:[.cart-view_&]:[border-top-style:solid]
  override:max-767:[.cart-view_&]:[border-top-color:var(--cart-border)] override:max-767:[.cart-view_&]:[padding:16px_0_max(16px,_env(safe-area-inset-bottom))_0]
  override:max-767:[.cart-view_&]:[gap:12px] override:max-767:[.cart-view_&]:[background:var(--cart-card)]
`} aria-label="Thanh toán giỏ hàng"><div className={`
cart-mobile-total
  override:[.cart-view_&_strong]:[font-family:Arial,_sans-serif] override:[.cart-view_&_strong]:[overflow-wrap:anywhere]
  override:[.cart-view_&_strong]:[font-variant-numeric:tabular-nums] override:[.cart-view_&_strong]:[text-decoration-line:none]
  override:[.cart-view_&_strong]:[text-decoration-style:solid] override:[.cart-view_&_strong]:[text-decoration-color:currentColor]
  override:[.cart-view_&_strong]:[text-decoration-thickness:auto] override:max-767:[.cart-view_&]:grid override:max-767:[.cart-view_&]:min-w-0
  override:max-767:[.cart-view_&]:[gap:4px] override:max-767:[.cart-view_&_>_span]:text-[length:11px] override:max-767:[.cart-view_&_>_span]:text-[color:var(--cart-muted)]
  override:max-767:[.cart-view_&_>_span]:[line-height:18px] override:max-767:[.cart-view_&_strong]:text-[length:19px]
  override:max-767:[.cart-view_&_strong]:text-[color:var(--cart-red)] override:max-767:[.cart-view_&_strong]:[line-height:26px]
  override:max-767:[.cart-view_&_strong]:[font-weight:700]
`} aria-live="polite"><span>Tổng thanh toán</span><strong>{money(cart.totalAmount)}</strong></div><CartCheckoutAction disabled={busy || unavailable} /></div>
      </>}
  </div>;
}
