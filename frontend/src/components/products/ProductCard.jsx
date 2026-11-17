import { useState } from 'react';
import { Link } from 'react-router-dom';
import ImagePlaceholder from '../ImagePlaceholder.jsx';
import StoreIcon from '../StoreIcon.jsx';
import { paths } from '../../config/storefront.js';
import { useAddToCart } from '../../services/useAddToCart.js';

const priceFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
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
      height="220"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}


export default function ProductCard({ product, actionLabel = 'Xem chi tiết', showAddToCart = false }) {
  const addToCart = useAddToCart();
  const [message, setMessage] = useState('');
  const hasDiscount = Number.isFinite(product.originalPrice) && product.originalPrice > product.price;
  const badge = product.badge ?? (hasDiscount ? `-${Math.round((1 - product.price / product.originalPrice) * 100)}%` : '');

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
        <div className="product-media">
          <ProductImage key={product.image} src={product.image} alt={product.imageAlt ?? product.name} />
          {badge && <span className={`product-badge${badge === 'MỚI' ? ' product-badge-new' : ''}`}>{badge}</span>}
        </div>
        <div className="product-copy">
          <h3>{product.name}</h3>
          {(product.rating != null || product.sold != null) && <div className="product-meta">
            {product.rating != null && <span><span aria-hidden="true">★</span> {product.rating}{product.reviewCount != null && ` (${product.reviewCount} đánh giá)`}</span>}
            {product.sold != null && <span>Đã bán {product.sold}+</span>}
          </div>}
          <div className="product-prices"><p className="product-price">{priceFormatter.format(product.price)}</p>
            {hasDiscount && <del className="product-original-price">{priceFormatter.format(product.originalPrice)}</del>}
          </div>
          <span className="product-buy">{actionLabel} <StoreIcon name="arrow" size={16} /></span>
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