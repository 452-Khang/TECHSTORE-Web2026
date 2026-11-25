import StoreIcon from '../StoreIcon.jsx';
import { useAuthSession } from '../../services/authSession.js';
import { adminOrderMessage, isAdminSession } from '../../services/orderingPermissions.js';

export default function ProductPurchaseActions({ outOfStock, pendingAction, added, onAddToCart, onBuyNow }) {
  const session = useAuthSession();
  if (isAdminSession(session)) {
    return <p className="purchase-access-note mt-5 text-sm text-[color:var(--color-muted)]" role="note">{adminOrderMessage}</p>;
  }
  const disabled = outOfStock || pendingAction !== null;
  return <div className={`
detail-actions
  component:[.product-detail-page_&]:mt-[20px] component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:[gap:10px]
  component:[.product-detail-page_&_button]:flex component:[.product-detail-page_&_button]:min-h-[52px] component:[.product-detail-page_&_button]:w-full
  component:[.product-detail-page_&_button]:items-center component:[.product-detail-page_&_button]:justify-center
  component:[.product-detail-page_&_button]:text-[length:14px] component:[.product-detail-page_&_button]:[line-height:22px]
  component:[.product-detail-page_&_button]:[font-weight:650]
  component:[.product-detail-page_&_button]:[transition:background_180ms,_border-color_180ms,_transform_180ms,_box-shadow_180ms]
  component:[.product-detail-page_&_button]:[padding:12px_14px_12px_14px] component:[.product-detail-page_&_button]:[border-radius:10px]
  component:[.product-detail-page_&_button]:[border:2px_solid_var(--pd-brand)] component:[.product-detail-page_&_button]:[gap:9px]
  component:[.product-detail-page_&_button:active:enabled]:[transform:translateY(1px)] component:[.product-detail-page_&_button:active:enabled]:[box-shadow:none]
  component:[.product-detail-page_&_button:disabled]:[cursor:not-allowed] component:[.product-detail-page_&_button:disabled]:opacity-[.5]
  component:[.product-detail-page_&_button:disabled]:[box-shadow:none]
  component:max-860:[.product-detail-page_.pd-mobile-purchase_&]:grid-cols-[minmax(0,_1fr)_minmax(0,_1fr)]
  component:max-860:[.product-detail-page_.pd-mobile-purchase_&]:[margin:0px] component:max-860:[.product-detail-page_.pd-mobile-purchase_&]:[gap:8px]
  component:max-860:[.product-detail-page_.pd-mobile-purchase_&_button]:min-h-[44px] component:max-860:[.product-detail-page_.pd-mobile-purchase_&_button]:text-[length:12px]
  component:max-860:[.product-detail-page_.pd-mobile-purchase_&_button]:[line-height:18px]
  component:max-860:[.product-detail-page_.pd-mobile-purchase_&_button]:[padding:8px] component:motion-reduce:[.product-detail-page_&_button:hover:enabled]:[transform:none]
`} aria-busy={pendingAction !== null}>
    <button type="button" className={`
detail-add-button
  component:[.product-detail-page_&]:text-[color:var(--pd-brand)] component:[.product-detail-page_&]:[border-width:1.5px]
  component:[.product-detail-page_&]:[background:var(--pd-card)] component:[.product-detail-page_&:hover:enabled]:[background:var(--pd-surface)]
`} disabled={disabled} onClick={onAddToCart}>
      <StoreIcon name={added ? 'check' : 'cart'} size={20} />
      <span>{pendingAction === 'add' ? 'Đang thêm…' : added ? 'Đã thêm' : 'Thêm vào giỏ hàng'}</span>
    </button>
    <button type="button" className={`
detail-buy-button primary-button
  component:inline-flex component:min-h-[44px] component:items-center component:justify-center component:text-[length:14px] component:text-[color:white]
  component:[line-height:22px] component:[font-weight:600] component:[transition:background_.15s] component:[padding:11px_24px_11px_24px] component:[border-radius:7px]
  component:[border:1px_solid_transparent] component:[gap:12px] component:[background:#242424] component:[&:hover]:[background:#414141] component:[&:disabled]:[cursor:wait]
  component:[&:disabled]:opacity-[.65] component:[.hero-copy_&]:mt-[28px] component:[.hero-copy_&]:min-h-[42px] component:[.hero-copy_&]:text-[length:12px]
  component:[.hero-copy_&]:[padding:9px_14px_9px_14px] component:[.catalog-filters_&]:mt-[4px] component:[.catalog-filters_&]:min-h-[40px]
  component:[.catalog-filters_&]:text-[length:13px] component:[.catalog-filters_&]:[padding:8px_12px_8px_12px] component:[.catalog-empty_&]:mt-[24px]
  component:[.integration-panel_&]:mt-[28px] component:[.product-detail-page_&]:text-[color:var(--pd-card)] component:[.product-detail-page_&]:[box-shadow:var(--pd-shadow)]
  component:[.product-detail-page_&]:[background:var(--pd-brand)] component:[.product-detail-page_&:hover:enabled]:[transform:translateY(-1px)]
  component:[.product-detail-page_&:hover:enabled]:[box-shadow:var(--pd-shadow)] component:[.product-detail-page_&:hover:enabled]:[border-color:var(--pd-brand)]
  component:[.product-detail-page_&:hover:enabled]:[background:var(--pd-brand-hover)] component:[.cart-empty_>_&]:min-w-[220px]
  component:[.cart-empty_>_&]:text-[length:13px] component:max-767:[.cart-empty_>_&]:w-full component:max-767:[.cart-empty_>_&]:min-w-0 override:[.cart-view_&]:min-h-[48px]
  override:[.cart-view_&]:text-[length:14px] override:[.cart-view_&]:text-[color:var(--cart-card)] override:[.cart-view_&]:[line-height:24px]
  override:[.cart-view_&]:[font-weight:600] override:[.cart-view_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms]
  override:[.cart-view_&]:[border-radius:10px] override:[.cart-view_&]:[border:1px_solid_var(--cart-brand)] override:[.cart-view_&]:[background:var(--cart-brand)]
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
`} disabled={disabled} onClick={onBuyNow}>
      {pendingAction === 'buy' ? 'Đang xử lý…' : 'Mua ngay'}
    </button>
  </div>;
}
