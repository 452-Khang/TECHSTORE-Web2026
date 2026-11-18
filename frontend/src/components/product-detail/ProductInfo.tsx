import type { ProductDetailData, ProductFeedback, PurchaseAction } from './productDetailTypes.js';

type ProductInfoProps = {
  product: ProductDetailData;
  shortDescription: string;
  pendingAction: PurchaseAction | null;
  feedback: ProductFeedback | null;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onViewCart: () => void;
};

function formatPrice(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
}

export default function ProductInfo({
  product,
  shortDescription,
  pendingAction,
  feedback,
  onAddToCart,
  onBuyNow,
  onViewCart,
}: ProductInfoProps) {
  const hasDiscount = product.originalPrice !== undefined && product.originalPrice > product.price;
  const savingsPercent = hasDiscount && product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const isOutOfStock = product.stock === 0;
  const isPurchasing = pendingAction !== null;

  return (
    <section className="detail-summary" aria-labelledby="product-detail-title">
      <h1 id="product-detail-title">{product.name}</h1>

      {shortDescription && <p className="detail-short-description">{shortDescription}</p>}

      <div className="detail-price">
        <span className="detail-price-label">{hasDiscount ? 'Giá khuyến mãi' : 'Giá bán'}</span>
        <div className="detail-price-values">
          <strong className={hasDiscount ? 'is-discounted' : ''}>{formatPrice(product.price)}</strong>
          {hasDiscount && product.originalPrice !== undefined && (
            <del>{formatPrice(product.originalPrice)}</del>
          )}
          {hasDiscount && <span className="detail-savings">Tiết kiệm {savingsPercent}%</span>}
        </div>
      </div>

      {product.stock !== undefined && (
        <p className={`detail-stock${isOutOfStock ? ' is-out-of-stock' : ''}`} role="status">
          <span className="detail-stock-indicator" aria-hidden="true" />
          {isOutOfStock ? 'Hết hàng' : `Còn hàng · ${product.stock} sản phẩm`}
        </p>
      )}

      <div className="detail-actions" aria-busy={isPurchasing}>
        <button
          type="button"
          className="detail-add-button"
          disabled={isOutOfStock || isPurchasing}
          onClick={onAddToCart}
        >
          {pendingAction === 'add' ? 'Đang thêm…' : 'Thêm vào giỏ hàng'}
        </button>
        <button
          type="button"
          className="detail-buy-button primary-button"
          disabled={isOutOfStock || isPurchasing}
          onClick={onBuyNow}
        >
          {pendingAction === 'buy' ? 'Đang xử lý…' : 'Mua ngay'}
        </button>
      </div>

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
    </section>
  );
}
