export default function HomeCatalogStatus({ status, error, retry, empty = false }) {
  if (status === 'loading') {
    return <div className={`
catalog-empty home-section
  component:mt-[20px] component:text-center component:[padding:48px_24px_48px_24px] component:[border-radius:12px] component:[border:1px_solid_var(--color-line)]
  component:[background:var(--color-surface)] component:[&_h3]:text-[length:21px] component:[&_h3]:[line-height:30px] component:[&_h3]:[font-weight:600]
  component:[&_p]:mt-[10px] component:[&_p]:[line-height:24px] component:[&_p]:text-[color:var(--color-muted)] component:max-767:mt-[32px]
  component:max-767:[padding:32px_20px_32px_20px]
`} role="status"><p>Đang tải sản phẩm…</p></div>;
  }
  if (status === 'error') {
    return <div className={`
catalog-empty home-section
  component:mt-[20px] component:text-center component:[padding:48px_24px_48px_24px] component:[border-radius:12px] component:[border:1px_solid_var(--color-line)]
  component:[background:var(--color-surface)] component:[&_h3]:text-[length:21px] component:[&_h3]:[line-height:30px] component:[&_h3]:[font-weight:600]
  component:[&_p]:mt-[10px] component:[&_p]:[line-height:24px] component:[&_p]:text-[color:var(--color-muted)] component:max-767:mt-[32px]
  component:max-767:[padding:32px_20px_32px_20px]
`} role="alert">
      <h2>Chưa tải được sản phẩm</h2>
      <p>{error}</p>
      <button type="button" className={`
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
`} onClick={retry}>Thử lại</button>
    </div>;
  }
  if (empty) {
    return <div className={`
catalog-empty home-section
  component:mt-[20px] component:text-center component:[padding:48px_24px_48px_24px] component:[border-radius:12px] component:[border:1px_solid_var(--color-line)]
  component:[background:var(--color-surface)] component:[&_h3]:text-[length:21px] component:[&_h3]:[line-height:30px] component:[&_h3]:[font-weight:600]
  component:[&_p]:mt-[10px] component:[&_p]:[line-height:24px] component:[&_p]:text-[color:var(--color-muted)] component:max-767:mt-[32px]
  component:max-767:[padding:32px_20px_32px_20px]
`} role="status">
      <h2>Chưa có sản phẩm</h2><p>Cửa hàng sẽ cập nhật sản phẩm trong thời gian tới.</p>
    </div>;
  }
  return null;
}
