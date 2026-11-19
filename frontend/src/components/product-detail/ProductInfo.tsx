import type { ProductDetailData, ProductFeedback, PurchaseAction } from './productDetailTypes.js';
import StoreIcon from '../StoreIcon.jsx';
import ProductPurchaseActions from './ProductPurchaseActions.js';
import { formatDetailPrice as formatPrice } from './productDetailUtils.js';
import ReviewStars from './ReviewStars.js';
import type { ProductReview } from './reviewService.js';
import { scrollToReviews } from './useProductReviews.js';

const policies = [
  { icon: 'shield', title: 'Bảo hành chính hãng', description: 'Theo chính sách nhà sản xuất' },
  { icon: 'truck', title: 'Giao hàng nhanh', description: 'Giao hàng trên toàn quốc' },
  { icon: 'warranty', title: 'Đổi trả trong 7 ngày', description: 'Theo điều kiện đổi trả' },
  { icon: 'support', title: 'Hỗ trợ 24/7', description: 'Đồng hành cùng bạn' },
];

type ProductInfoProps = {
  product: ProductDetailData;
  shortDescription: string;
  pendingAction: PurchaseAction | null;
  feedback: ProductFeedback | null;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onViewCart: () => void;
  quantity: number;
  added: boolean;
  onQuantityChange: (quantity: number) => void;
  reviews: ProductReview[];
};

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
  reviews,
}: ProductInfoProps) {
  const hasDiscount = product.originalPrice !== undefined && product.originalPrice > product.price;
  const savingsPercent = hasDiscount && product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const isOutOfStock = product.stock === 0;
  const isPurchasing = pendingAction !== null;
  const lowStock = product.stock !== undefined && product.stock > 0 && product.stock <= 5;
  const maxQuantity = Math.max(1, Math.min(product.stock ?? 99, 99));
  const average = reviews.length ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length : 0;

  return (
    <section className="detail-summary" aria-labelledby="product-detail-title">
      <p className="pd-eyebrow"><span aria-hidden="true" /> KHÁM PHÁ CÔNG NGHỆ</p>
      <h1 id="product-detail-title">{product.name}</h1>
      {reviews.length > 0 && <a href="#danh-gia" className="pd-review-summary-link" onClick={(event) => {
        event.preventDefault(); scrollToReviews();
      }}><ReviewStars value={average} /><strong>{average.toFixed(1)}</strong><span>· {reviews.length} đánh giá</span></a>}

      {shortDescription && <p className="detail-short-description">{shortDescription}</p>}

      <div className="detail-price">
        <span className="detail-price-label">{hasDiscount ? 'Giá khuyến mãi' : 'Giá bán'}</span>
        <div className="detail-price-values">
          <strong className={hasDiscount ? 'is-discounted' : ''}>{formatPrice(product.price)}</strong>
          {hasDiscount && product.originalPrice !== undefined && (
            <del>{formatPrice(product.originalPrice)}</del>
          )}
          {hasDiscount && <span className="detail-savings">Tiết kiệm {savingsPercent || '<1'}%</span>}
        </div>
      </div>

      {product.stock !== undefined && (
        <p className={`detail-stock${isOutOfStock ? ' is-out-of-stock' : lowStock ? ' pd-low-stock' : ''}`} role="status">
          <span className="detail-stock-indicator" aria-hidden="true" />
          {isOutOfStock ? 'Hết hàng' : `${lowStock ? 'Sắp hết hàng' : 'Còn hàng'} · ${product.stock} sản phẩm`}
        </p>
      )}

      <div className="pd-quantity-row">
        <label htmlFor="pd-quantity">Số lượng</label>
        <div className="pd-quantity-control">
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
          className={`detail-feedback detail-feedback-${feedback.type}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live={feedback.type === 'error' ? 'assertive' : 'polite'}
        >
          <span>{feedback.message}</span>
          {feedback.type === 'success' && (
            <button type="button" onClick={onViewCart}>Đi đến giỏ hàng</button>
          )}
        </div>
      )}
      <div className="pd-policies">
        <h2>An tâm mua sắm tại TECHSTORE</h2>
        <ul>{policies.map((policy) => <li key={policy.icon}>
          <StoreIcon name={policy.icon} size={22} />
          <div><h3>{policy.title}</h3><p>{policy.description}</p></div>
        </li>)}</ul>
      </div>
    </section>
  );
}
