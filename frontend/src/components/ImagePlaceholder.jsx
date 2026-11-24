export default function ImagePlaceholder({ label, className = '' }) {
  return (
    <div className={(`image-placeholder ${className}` || '') + " component:flex component:flex-col component:items-center component:justify-center component:[overflow:hidden] component:text-[length:10px] component:text-[color:#707070] component:[line-height:16px] component:[gap:14px] component:[background:var(--color-placeholder)] override:[.cart-view_.cart-product-image_&]:h-full override:[.cart-view_.cart-product-image_&]:w-full override:[.cart-view_.cart-product-image_&]:text-[length:10px] override:[.cart-view_.cart-product-image_&]:text-[color:var(--cart-muted)] override:[.cart-view_.cart-product-image_&]:[line-height:16px] override:[.cart-view_.cart-product-image_&]:[gap:8px] override:[.cart-view_.cart-product-image_&]:[background:var(--cart-surface)] override:[.cart-product-image_&]:h-full override:[.cart-product-image_&]:min-h-0 override:[.cart-product-image_&]:w-full override:[.cart-product-image_&]:text-[length:8px] override:[.cart-product-image_&]:[border-radius:inherit] override:[.co-page_.checkout-items_.cart-product-image_&]:h-full override:[.co-page_.checkout-items_.cart-product-image_&]:min-h-0 override:[.co-page_.checkout-items_.cart-product-image_&]:w-full override:[.co-page_.checkout-items_.cart-product-image_&]:text-[length:8px] override:[.co-page_.checkout-items_.cart-product-image_&]:text-[color:var(--co-muted)] override:[.co-page_.checkout-items_.cart-product-image_&]:[line-height:12px] override:[.co-page_.checkout-items_.cart-product-image_&]:[gap:6px] override:[.co-page_.checkout-items_.cart-product-image_&]:[background:var(--co-surface)]"} aria-hidden="true">
      <span className={`
placeholder-symbol
  component:grid component:h-[34px] component:w-[42px] component:shrink-[0] component:place-items-center component:[border-radius:5px] component:[border:2px_solid_#a3a3a3]
  component:[&::after]:h-[18px] component:[&::after]:w-[24px] component:[&::after]:[content:''] component:[&::after]:[border-radius:3px]
  component:[&::after]:[background:#d8d8d8] component:[.home-page-after-hero_&]:[border-color:#b2b0a8] component:[.home-page-after-hero_&::after]:[background:#dedcd5]
  override:[.cart-view_.cart-product-image_&]:h-[26px] override:[.cart-view_.cart-product-image_&]:w-[32px]
  override:[.cart-view_.cart-product-image_&]:[border-color:#aaa69d] override:[.cart-view_.cart-product-image_&::after]:h-[12px]
  override:[.cart-view_.cart-product-image_&::after]:w-[18px] override:[.cart-view_.cart-product-image_&::after]:[background:var(--cart-border)]
  override:[.cart-product-image_&]:h-[18px] override:[.cart-product-image_&]:w-[22px] override:[.co-page_.checkout-items_&]:h-[18px]
  override:[.co-page_.checkout-items_&]:w-[22px] override:[.co-page_.checkout-items_&]:[border-color:var(--co-border-hover)]
  override:[.co-page_.checkout-items_&::after]:h-[8px] override:[.co-page_.checkout-items_&::after]:w-[12px]
  override:[.co-page_.checkout-items_&::after]:[background:var(--co-border)]
`} />
      <span>{label}</span>
    </div>
  );
}
