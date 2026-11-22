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
    return <ImagePlaceholder className="product-placeholder" label="Chưa có ảnh" />;
  }

  return (
    <img
      className="product-image"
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
    <article className="product-card">
      <Link className="product-card-link" state={{ product }} to={`${paths.products}/${encodeURIComponent(product.slug)}`}>
        {hasDiscount && <span className="product-discount">Giảm {discountLabel(product.originalPrice, product.price)}</span>}
        <div className="product-media">
          <ProductImage key={product.image} src={product.image} alt={product.imageAlt ?? product.name} />
          {badge && <span className={`product-badge${badge === 'MỚI' ? ' product-badge-new' : ''}`}>{badge}</span>}
        </div>
        <div className="product-copy">
          <h3>{product.name}</h3>
          <div className="product-prices"><p className="product-price">{priceFormatter.format(product.price)}</p>
            {hasDiscount && <div className="product-discount-row">
              <del className="product-original-price">{priceFormatter.format(product.originalPrice)}</del>
            </div>}
          </div>
          <div className="product-meta">
            {hasReviews ? <span className="product-rating" aria-label={`${rating} trên 5 sao, ${reviewCount} đánh giá`}>
              <span className="product-stars" aria-hidden="true">★★★★★<span style={{ width: `${rating * 20}%` }}>★★★★★</span></span>
              <strong>{rating.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong>
              <span className="product-review-count">({reviewCount})</span>
            </span> : reviewCount === 0 ? <span className="product-no-reviews">Chưa có đánh giá</span> : null}
            {Number.isSafeInteger(sold) && sold >= 0 && <span className="product-sold">Đã bán {sold.toLocaleString('vi-VN')}</span>}
          </div>
        </div>
      </Link>
      {showAddToCart && (
        <div className="product-card-actions">
          <button type="button" className="primary-button" onClick={handleAdd}>Thêm vào giỏ</button>
          {message && <p role="status">{message}</p>}
        </div>
      )}
    </article>
  );
}
