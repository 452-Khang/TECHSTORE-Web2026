import { useState } from 'react';
import { Link } from 'react-router-dom';
import ImagePlaceholder from '../ImagePlaceholder.jsx';
import { paths } from '../../config/storefront.js';
import { useAddToCart } from '../../services/useAddToCart.js';
import { discountLabel } from '../../services/productPresentation.js';

const priceFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 2,
});

function ProductImage({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <ImagePlaceholder className={`
product-placeholder
  component:[aspect-ratio:1_/_1] component:w-full component:[.catalog-grid_&]:[aspect-ratio:1_/_1] component:[.home-page-after-hero_&]:text-[color:#85847d]
  component:[.home-page-after-hero_&]:[background:#f6f5f2] component:[.product-detail-page_.pd-related-grid_&]:[background:var(--pd-surface)]
`} label="Chưa có ảnh" />;
  }

  return (
    <img
      className={`
product-image
  component:block component:[aspect-ratio:1_/_1] component:h-auto component:w-full component:object-contain component:[.catalog-grid_&]:[aspect-ratio:1_/_1]
  component:[.home-page_&]:object-contain
`}
      src={src}
      alt={alt}
      width="320"
      height="280"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}


export default function ProductCard({ product, showAddToCart = false }) {
  const addToCart = useAddToCart();
  const [message, setMessage] = useState('');
  const hasDiscount = Number.isFinite(product.originalPrice) && product.originalPrice > product.price;
  const rating = product.rating;
  const reviewCount = product.reviewCount;
  const hasReviews = reviewCount > 0 && Number.isFinite(rating) && rating >= 1 && rating <= 5;
  const sold = product.sold;
  const badge = product.badge;

  async function handleAdd() {
    try {
      const result = await addToCart(product.id, 1);
      setMessage(result.ok ? 'Đã thêm vào giỏ hàng.' : '');
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <article className={`
product-card
  component:relative component:h-full component:[transition:border-color_.15s] component:[border-radius:12px] component:[border:1px_solid_#e7e7e7]
  component:[background:white] component:[&:hover]:[border-color:#8b8b8b] component:[&:focus-within]:[border-color:#8b8b8b]
  component:[.home-page-after-hero_&]:[box-shadow:none] component:[.home-page-after-hero_&]:[transition:border-color_.2s,_box-shadow_.2s]
  component:[.home-page-after-hero_&]:[border-radius:10px] component:[.home-page-after-hero_&]:[border-color:#e8e7e3] component:[.home-page-after-hero_&]:[background:white]
  component:[.home-page-after-hero_&:hover]:[box-shadow:0_5px_18px_#20202008] component:[.home-page-after-hero_&:hover]:[border-color:#c5c3bb]
  component:[.home-page-after-hero_&:focus-within]:[box-shadow:0_5px_18px_#20202008] component:[.home-page-after-hero_&:focus-within]:[border-color:#c5c3bb]
  component:[.product-detail-page_.pd-related-grid_&]:text-[color:var(--pd-ink)]
  component:[.product-detail-page_.pd-related-grid_&]:[transition:border-color_180ms,_background-color_180ms]
  component:[.product-detail-page_.pd-related-grid_&]:[border-color:var(--pd-border)] component:[.product-detail-page_.pd-related-grid_&]:[background:var(--pd-card)]
  component:can-hover:[.product-detail-page_.pd-related-grid_&:hover]:[box-shadow:none]
  component:can-hover:[.product-detail-page_.pd-related-grid_&:hover]:[border-color:var(--pd-muted)]
  component:can-hover:[.product-detail-page_.pd-related-grid_&:hover]:[background:var(--pd-card)]
  component:motion-reduce:[.product-detail-page_.pd-related-grid_&:hover]:[transform:none]
`}>
      <Link className="product-card-link component:flex component:h-full component:flex-col component:[padding:12px] component:[border-radius:inherit] component:max-767:[padding:10px]" state={{ product }} to={`${paths.products}/${encodeURIComponent(product.slug)}`}>
        {hasDiscount && <span className={`
product-discount
  component:absolute component:top-[-6px] component:left-[12px] component:z-[1] component:text-[length:12px] component:text-[color:white] component:[line-height:16px]
  component:[font-weight:600] component:[padding:4px_10px_4px_10px] component:[border-radius:6px] component:[background:#d70018]
  component:[.product-detail-page_.pd-related-grid_&]:[background:var(--pd-red)]
`}>Giảm {discountLabel(product.originalPrice, product.price)}</span>}
        <div className={`
product-media
  component:relative component:[overflow:hidden] component:[border-radius:9px] component:[background:var(--color-placeholder)]
  component:[.home-page-after-hero_&]:[background:#f6f5f2] component:[.product-detail-page_.pd-related-grid_&]:[background:var(--pd-surface)]
`}>
          <ProductImage key={product.image} src={product.image} alt={product.imageAlt ?? product.name} />
          {badge && <span className={(`product-badge${badge === 'MỚI' ? ' product-badge-new' : ''}` || '') + " component:absolute component:top-[10px] component:left-[10px] component:text-[length:10px] component:text-[color:#424242] component:[line-height:15px] component:[padding:3px_8px_3px_8px] component:[&:where(.product-badge-new)]:[font-weight:600] component:[&:where(.product-badge-new)]:[border-radius:5px] component:[&:where(.product-badge-new)]:[border:1px_solid_#d2d2d2] component:[&:where(.product-badge-new)]:[background:white] component:[.home-page-after-hero_&]:[font-weight:600] component:[.home-page-after-hero_&]:text-[color:#655225] component:[.home-page-after-hero_&]:[border-radius:4px] component:[.home-page-after-hero_&]:[background:#f5eed9] component:[.product-detail-page_.pd-related-grid_&]:text-[color:var(--pd-muted)] component:[.product-detail-page_.pd-related-grid_&]:[border-color:var(--pd-border)] component:[.product-detail-page_.pd-related-grid_&]:[background:var(--pd-surface)]"}>{badge}</span>}
        </div>
        <div className={`
product-copy
  component:flex component:flex-[1] component:flex-col component:items-stretch component:[padding:12px_1px_0_1px] component:[&_h3]:min-h-[40px]
  component:[&_h3]:text-[length:13px] component:[&_h3]:[overflow-wrap:anywhere] component:[&_h3]:[line-height:20px] component:[&_h3]:[font-weight:600]
  component:[.home-page_&_h3]:min-h-0 component:max-767:[&_h3]:min-h-[42px] component:max-767:[&_h3]:text-[length:13px] component:max-767:[&_h3]:[line-height:21px]
  component:max-479:[&_h3]:min-h-0 override:max-767:[.catalog-page-popover_&]:[padding:12px]
`}>
          <h3>{product.name}</h3>
          <div className="product-prices component:mt-[6px] component:mb-[10px] component:min-h-[58px] component:[.home-page_&]:min-h-[50px] component:max-479:min-h-[54px]"><p className={`
product-price
  component:text-[length:19px] component:[line-height:27px] component:[font-weight:700] component:[--tw-tracking:-.4px] component:tracking-[-.4px]
  component:max-767:text-[length:18px] component:max-767:[line-height:26px] component:[.home-page-after-hero_&]:text-[color:#dc2626]
  component:[.product-detail-page_.pd-related-grid_&]:text-[color:var(--pd-red)]
`}>{priceFormatter.format(product.price)}</p>
            {hasDiscount && <div className="product-discount-row component:mt-[4px] component:flex component:min-h-[20px] component:flex-wrap component:items-center component:[gap:8px]">
              <del className={`
product-original-price
  component:block component:text-[length:12px] component:text-[color:#707070] component:[line-height:19px]
  component:[.product-detail-page_.pd-related-grid_&]:text-[color:var(--pd-muted)]
`}>{priceFormatter.format(product.originalPrice)}</del>
            </div>}
          </div>
          <div className={`
product-meta
  component:flex component:flex-wrap component:items-center component:mt-auto component:justify-between component:gap-y-[6px] component:gap-x-[8px] component:pt-[10px]
  component:text-[length:11px] component:[border-top-width:1px] component:[border-top-style:solid] component:[border-top-color:#f0efeb] component:[line-height:18px]
  component:[&_>_span:last-child]:text-[color:#626262] component:max-767:text-[length:10px] component:max-479:mt-[10px] component:max-479:[&_>_span]:text-[length:11px]
  component:[.product-detail-page_.pd-related-grid_&]:text-[color:var(--pd-muted)] component:[.product-detail-page_.pd-related-grid_&]:[border-color:var(--pd-border)]
  component:[.product-detail-page_.pd-related-grid_&_>_span:last-child]:text-[color:var(--pd-muted)]
`}>
            {hasReviews ? <span className="product-rating component:inline-flex component:items-center component:[gap:5px]" aria-label={`${rating} trên 5 sao, ${reviewCount} đánh giá`}>
              <span className={`
product-stars
  component:relative component:inline-block component:text-[length:13px] component:text-[color:#dedede] component:[line-height:18px] component:whitespace-nowrap
  component:[&_>_span]:absolute component:[&_>_span]:top-0 component:[&_>_span]:right-auto component:[&_>_span]:bottom-0 component:[&_>_span]:left-0
  component:[&_>_span]:[overflow:hidden] component:[&_>_span]:text-[color:#e6a817] component:[.product-detail-page_.pd-related-grid_&]:text-[color:var(--pd-star-empty)]
  component:[.product-detail-page_.pd-related-grid_&_>_span]:text-[color:var(--pd-star)]
`} aria-hidden="true">★★★★★<span style={{ width: `${rating * 20}%` }}>★★★★★</span></span>
              <strong>{rating.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong>
              <span className="product-review-count component:text-[color:#707070]">({reviewCount})</span>
            </span> : reviewCount === 0 ? <span className="product-no-reviews">Chưa có đánh giá</span> : null}
            {Number.isSafeInteger(sold) && sold >= 0 && <span className="product-sold">Đã bán {sold.toLocaleString('vi-VN')}</span>}
          </div>
        </div>
      </Link>
      {showAddToCart && (
        <div className="product-card-actions">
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
`} onClick={handleAdd}>Thêm vào giỏ</button>
          {message && <p role="status">{message}</p>}
        </div>
      )}
    </article>
  );
}
