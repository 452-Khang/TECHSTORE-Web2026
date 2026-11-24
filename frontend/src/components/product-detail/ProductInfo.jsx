
import StoreIcon from '../StoreIcon.jsx';
import ProductPurchaseActions from './ProductPurchaseActions.jsx';
import { formatDetailPrice as formatPrice } from './productDetailUtils.js';
import ReviewStars from './ReviewStars.jsx';

import { scrollToReviews } from './useProductReviews.js';

const policies = [
  { icon: 'shield', title: 'Bảo hành chính hãng', description: 'Theo chính sách nhà sản xuất' },
  { icon: 'truck', title: 'Giao hàng nhanh', description: 'Giao hàng trên toàn quốc' },
  { icon: 'warranty', title: 'Đổi trả trong 7 ngày', description: 'Theo điều kiện đổi trả' },
  { icon: 'support', title: 'Hỗ trợ 24/7', description: 'Đồng hành cùng bạn' },
];

export default function ProductInfo({
  product,
  shortDescription,
  pendingAction,
  feedback,
  onAddToCart,
  onBuyNow,
  onViewCart,
  quantity,
  added,
  onQuantityChange,
  reviewSummary,
}) {
  const hasDiscount = product.originalPrice !== undefined && product.originalPrice > product.price;
  const savingsPercent = hasDiscount && product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const isOutOfStock = product.stock === 0;
  const isPurchasing = pendingAction !== null;
  const lowStock = product.stock !== undefined && product.stock > 0 && product.stock <= 5;
  const maxQuantity = Math.max(1, Math.min(product.stock ?? 99, 99));
  const reviewCount = reviewSummary.totalCount;
  const average = reviewSummary.averageRating;
  const hasReviews = reviewCount > 0 && Number.isFinite(average);

  return (
    <section className={`
detail-summary
  component:[.product-detail-page_&]:sticky component:[.product-detail-page_&]:top-[96px] component:[.product-detail-page_&]:[grid-column:2]
  component:[.product-detail-page_&]:[grid-row:1_/_span_2] component:[.product-detail-page_&]:max-h-[calc(100dvh_-_112px)] component:[.product-detail-page_&]:min-w-0
  component:[.product-detail-page_&]:[scrollbar-width:thin] component:[.product-detail-page_&]:[overflow-y:auto] component:[.product-detail-page_&]:[box-shadow:none]
  component:[.product-detail-page_&]:[padding:clamp(20px,_2.4vw,_30px)] component:[.product-detail-page_&]:[border-radius:12px]
  component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:[.product-detail-page_&_h1]:text-[length:clamp(26px,_2.6vw,_36px)] component:[.product-detail-page_&_h1]:[line-height:1.25]
  component:[.product-detail-page_&_h1]:[font-weight:750] component:[.product-detail-page_&_h1]:[--tw-tracking:-.9px] component:[.product-detail-page_&_h1]:tracking-[-.9px]
  component:[.product-detail-page_&_h1]:[overflow-wrap:anywhere] component:[.product-detail-page_&_h1]:[margin:0px] component:max-860:[.product-detail-page_&]:static
  component:max-860:[.product-detail-page_&]:[grid-column:auto] component:max-860:[.product-detail-page_&]:[grid-row:auto]
  component:max-860:[.product-detail-page_&]:max-h-none component:max-860:[.product-detail-page_&]:[overflow:visible]
  component:max-479:[.product-detail-page_&]:[padding:20px_16px_20px_16px] component:max-479:[.product-detail-page_&]:[border-radius:12px]
  component:max-479:[.product-detail-page_&_h1]:text-[length:28px]
`} aria-labelledby="product-detail-title">
      <p className={`
pd-eyebrow
  component:[.product-detail-page_&]:mb-[14px] component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:items-center
  component:[.product-detail-page_&]:text-[length:10px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)] component:[.product-detail-page_&]:[line-height:18px]
  component:[.product-detail-page_&]:[--tw-tracking:1.5px] component:[.product-detail-page_&]:tracking-[1.5px] component:[.product-detail-page_&]:[font-weight:700]
  component:[.product-detail-page_&]:[gap:8px] component:[.product-detail-page_&_>_span]:h-[8px] component:[.product-detail-page_&_>_span]:w-[8px]
  component:[.product-detail-page_&_>_span]:[border-radius:50%] component:[.product-detail-page_&_>_span]:[background:var(--pd-border)]
`}><span aria-hidden="true" /> KHÁM PHÁ CÔNG NGHỆ</p>
      <h1 id="product-detail-title">{product.name}</h1>
      <div className="pd-product-metrics component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-wrap component:[.product-detail-page_&]:items-center component:[.product-detail-page_&]:gap-x-[16px] component:[.product-detail-page_&]:gap-y-[8px] component:[.product-detail-page_&]:mt-[12px] component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]">
      <a href="#danh-gia" className={`
pd-review-summary-link
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:w-fit component:[.product-detail-page_&]:flex-wrap
  component:[.product-detail-page_&]:items-center component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&]:[gap:8px]
`} onClick={(event) => {
        event.preventDefault(); scrollToReviews();
      }}>{hasReviews ? <><ReviewStars value={average} /><strong>{average.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong><span>· {reviewCount.toLocaleString('vi-VN')} đánh giá</span></>
        : <span>{reviewCount === 0 ? 'Chưa có đánh giá' : 'Xem đánh giá'}</span>}</a>
      {Number.isSafeInteger(product.sold) && product.sold >= 0 && <span className="pd-product-sold">Đã bán {product.sold.toLocaleString('vi-VN')}</span>}
      </div>

      {shortDescription && <p className={`
detail-short-description
  component:[.product-detail-page_&]:mt-[14px] component:[.product-detail-page_&]:text-[length:14px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  component:[.product-detail-page_&]:[line-height:1.7] component:[.product-detail-page_&]:[overflow-wrap:anywhere]
`}>{shortDescription}</p>}

      <div className={`
detail-price
  component:[.product-detail-page_&]:mt-[24px] component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:[padding:18px]
  component:[.product-detail-page_&]:[border-radius:12px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[gap:8px]
  component:[.product-detail-page_&]:[background:var(--pd-surface)]
`}>
        <span className="detail-price-label component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)] component:[.product-detail-page_&]:[font-weight:600]">{hasDiscount ? 'Giá khuyến mãi' : 'Giá bán'}</span>
        <div className={`
detail-price-values
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-wrap component:[.product-detail-page_&]:items-center
  component:[.product-detail-page_&]:gap-y-[8px] component:[.product-detail-page_&]:gap-x-[12px] component:[.product-detail-page_&_strong]:w-full
  component:[.product-detail-page_&_strong]:text-[length:clamp(28px,_3vw,_36px)] component:[.product-detail-page_&_strong]:text-[color:var(--pd-red)]
  component:[.product-detail-page_&_strong]:[line-height:1.25] component:[.product-detail-page_&_strong]:[font-weight:750]
  component:[.product-detail-page_&_strong]:[--tw-tracking:-.8px] component:[.product-detail-page_&_strong]:tracking-[-.8px]
  component:[.product-detail-page_&_del]:text-[length:14px] component:[.product-detail-page_&_del]:text-[color:var(--pd-muted)]
  component:[.product-detail-page_&_del]:[line-height:22px]
`}>
          <strong className={hasDiscount ? 'is-discounted' : ''}>{formatPrice(product.price)}</strong>
          {hasDiscount && product.originalPrice !== undefined && (
            <del>{formatPrice(product.originalPrice)}</del>
          )}
          {hasDiscount && <span className={`
detail-savings
  component:[.product-detail-page_&]:inline-flex component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-error)]
  component:[.product-detail-page_&]:[line-height:18px] component:[.product-detail-page_&]:[font-weight:650] component:[.product-detail-page_&]:[padding:4px_9px_4px_9px]
  component:[.product-detail-page_&]:[border-radius:6px] component:[.product-detail-page_&]:[background:var(--pd-red-soft)]
`}>Tiết kiệm {savingsPercent || '<1'}%</span>}
        </div>
      </div>

      {product.stock !== undefined && (
        <p className={(`detail-stock${isOutOfStock ? ' is-out-of-stock' : lowStock ? ' pd-low-stock' : ''}` || '') + " component:[.product-detail-page_&]:mt-[18px] component:[.product-detail-page_&]:inline-flex component:[.product-detail-page_&]:items-center component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-green-text)] component:[.product-detail-page_&]:[line-height:20px] component:[.product-detail-page_&]:[font-weight:600] component:[.product-detail-page_&]:[padding:5px_10px_5px_10px] component:[.product-detail-page_&]:[border-radius:6px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[gap:8px] component:[.product-detail-page_&]:[background:var(--pd-card)] component:[.product-detail-page_&.pd-low-stock]:text-[color:var(--pd-amber)] component:[.product-detail-page_&.pd-low-stock]:[border-color:var(--pd-border)] component:[.product-detail-page_&.pd-low-stock]:[background:var(--pd-card)] component:[.product-detail-page_&.is-out-of-stock]:text-[color:var(--pd-muted)] component:[.product-detail-page_&.is-out-of-stock]:[border-color:var(--pd-border)] component:[.product-detail-page_&.is-out-of-stock]:[background:var(--pd-surface)]"} role="status">
          <span className={`
detail-stock-indicator
  component:[.product-detail-page_&]:h-[7px] component:[.product-detail-page_&]:w-[7px] component:[.product-detail-page_&]:flex-[0_0_auto]
  component:[.product-detail-page_&]:[border-radius:50%] component:[.product-detail-page_&]:[background:var(--pd-green)]
  component:[.product-detail-page_.pd-low-stock_&]:[background:var(--pd-amber)] component:[.product-detail-page_.is-out-of-stock_&]:[background:var(--pd-muted)]
`} aria-hidden="true" />
          {isOutOfStock ? 'Hết hàng' : `${lowStock ? 'Sắp hết hàng' : 'Còn hàng'} · ${product.stock} sản phẩm`}
        </p>
      )}

      <div className={`
pd-quantity-row
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:items-center component:[.product-detail-page_&]:mt-[20px]
  component:[.product-detail-page_&]:justify-between component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:[font-weight:600]
  component:[.product-detail-page_&]:[gap:16px]
`}>
        <label htmlFor="pd-quantity">Số lượng</label>
        <div className={`
pd-quantity-control
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:items-center component:[.product-detail-page_&]:[overflow:hidden]
  component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)]
  component:[.product-detail-page_&_button]:h-[40px] component:[.product-detail-page_&_button]:w-[40px] component:[.product-detail-page_&_button]:text-[length:20px]
  component:[.product-detail-page_&_button]:[transition:background_180ms] component:[.product-detail-page_&_button]:[background:var(--pd-surface)]
  component:[.product-detail-page_&_button:hover:enabled]:text-[color:var(--pd-brand)] component:[.product-detail-page_&_button:hover:enabled]:[background:var(--pd-surface)]
  component:[.product-detail-page_&_input]:h-[40px] component:[.product-detail-page_&_input]:w-[44px] component:[.product-detail-page_&_input]:[appearance:textfield]
  component:[.product-detail-page_&_input]:text-center component:[.product-detail-page_&_input]:text-[length:14px]
  component:[.product-detail-page_&_input]:[-moz-appearance:textfield] component:[.product-detail-page_&_input]:[border:0_none_currentColor]
  component:[.product-detail-page_&_input]:[background:var(--pd-card)] component:[.product-detail-page_&_input::-webkit-inner-spin-button]:[appearance:none]
  component:[.product-detail-page_&_input::-webkit-inner-spin-button]:[margin:0px] component:[.product-detail-page_&_input::-webkit-outer-spin-button]:[appearance:none]
  component:[.product-detail-page_&_input::-webkit-outer-spin-button]:[margin:0px] component:[.product-detail-page_&_:disabled]:[cursor:not-allowed]
  component:[.product-detail-page_&_:disabled]:opacity-[.45]
`}>
          <button type="button" aria-label="Giảm số lượng" disabled={isOutOfStock || isPurchasing || quantity <= 1}
            onClick={() => onQuantityChange(quantity - 1)}>−</button>
          <input id="pd-quantity" type="number" inputMode="numeric" min={1} max={maxQuantity}
            disabled={isOutOfStock || isPurchasing} value={quantity}
            onChange={(event) => onQuantityChange(Number(event.target.value))} />
          <button type="button" aria-label="Tăng số lượng" disabled={isOutOfStock || isPurchasing || quantity >= maxQuantity}
            onClick={() => onQuantityChange(quantity + 1)}>+</button>
        </div>
      </div>

      <ProductPurchaseActions outOfStock={isOutOfStock} pendingAction={pendingAction} added={added}
        onAddToCart={onAddToCart} onBuyNow={onBuyNow} />

      {feedback && (
        <div
          className={(`detail-feedback detail-feedback-${feedback.type}` || '') + " component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-wrap component:[.product-detail-page_&]:items-center component:[.product-detail-page_&]:mt-[14px] component:[.product-detail-page_&]:justify-between component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:[line-height:20px] component:[.product-detail-page_&]:[padding:12px] component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border:1px_solid_transparent] component:[.product-detail-page_&]:[gap:10px] component:[.product-detail-page_&:where(.detail-feedback-error)]:text-[color:var(--pd-error)] component:[.product-detail-page_&:where(.detail-feedback-error)]:[border-color:var(--pd-border)] component:[.product-detail-page_&:where(.detail-feedback-error)]:[background:var(--pd-card)] component:[.product-detail-page_&:where(.detail-feedback-success)]:[border-top-color:var(--pd-border)] component:[.product-detail-page_&:where(.detail-feedback-success)]:[border-right-color:var(--pd-border)] component:[.product-detail-page_&:where(.detail-feedback-success)]:[border-bottom-color:var(--pd-border)] component:[.product-detail-page_&:where(.detail-feedback-success)]:[border-left-color:var(--pd-green)] component:[.product-detail-page_&:where(.detail-feedback-success)]:text-[color:var(--pd-ink)] component:[.product-detail-page_&:where(.detail-feedback-success)]:[border-left-width:3px] component:[.product-detail-page_&:where(.detail-feedback-success)]:[border-left-style:solid] component:[.product-detail-page_&:where(.detail-feedback-success)]:[background:var(--pd-card)] component:[.product-detail-page_&_button]:min-h-[36px] component:[.product-detail-page_&_button]:[font-weight:600] component:[.product-detail-page_&_button]:[padding:6px_10px_6px_10px] component:[.product-detail-page_&_button]:[border-radius:8px] component:[.product-detail-page_&_button]:[border:1px_solid_currentColor]"}
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live={feedback.type === 'error' ? 'assertive' : 'polite'}
        >
          <span>{feedback.message}</span>
          {feedback.type === 'success' && (
            <button type="button" onClick={onViewCart}>Đi đến giỏ hàng</button>
          )}
        </div>
      )}
      <div className={`
pd-policies
  component:[.product-detail-page_&]:mt-[24px] component:[.product-detail-page_&]:pt-[20px] component:[.product-detail-page_&]:[border-top-width:1px]
  component:[.product-detail-page_&]:[border-top-style:solid] component:[.product-detail-page_&]:[border-top-color:var(--pd-border)]
  component:[.product-detail-page_&_h2]:text-[length:13px] component:[.product-detail-page_&_h2]:[line-height:20px] component:[.product-detail-page_&_h2]:[font-weight:650]
  component:[.product-detail-page_&_ul]:mt-[16px] component:[.product-detail-page_&_ul]:grid component:[.product-detail-page_&_ul]:grid-cols-[repeat(4,_minmax(0,_1fr))]
  component:[.product-detail-page_&_ul]:[gap:8px] component:[.product-detail-page_&_li]:flex component:[.product-detail-page_&_li]:min-w-0
  component:[.product-detail-page_&_li]:flex-col component:[.product-detail-page_&_li]:items-center component:[.product-detail-page_&_li]:text-center
  component:[.product-detail-page_&_li]:[padding:10px_6px_10px_6px] component:[.product-detail-page_&_li]:[border-radius:10px]
  component:[.product-detail-page_&_li]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&_li]:[gap:8px]
  component:[.product-detail-page_&_li]:[background:var(--pd-surface)] component:[.product-detail-page_&_h3]:text-[length:11px]
  component:[.product-detail-page_&_h3]:[line-height:18px] component:[.product-detail-page_&_h3]:[font-weight:650] component:[.product-detail-page_&_p]:mt-[3px]
  component:[.product-detail-page_&_p]:text-[length:10px] component:[.product-detail-page_&_p]:text-[color:var(--pd-muted)]
  component:[.product-detail-page_&_p]:[line-height:16px] component:max-479:[.product-detail-page_&_ul]:grid-cols-[repeat(2,_minmax(0,_1fr))]
`}>
        <h2>An tâm mua sắm tại TECHSTORE</h2>
        <ul>{policies.map((policy) => <li key={policy.icon}>
          <StoreIcon name={policy.icon} size={22} />
          <div><h3>{policy.title}</h3><p>{policy.description}</p></div>
        </li>)}</ul>
      </div>
    </section>
  );
}
