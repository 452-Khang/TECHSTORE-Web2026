import { useState } from 'react';
import { Link } from 'react-router-dom';
import ImagePlaceholder from '../ImagePlaceholder.jsx';
import { paths } from '../../config/storefront.js';

const priceFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

function ProductImage({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <ImagePlaceholder className="product-placeholder" label="ẢNH SẢN PHẨM" />;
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

/** Thẻ hiển thị dùng chung cho TM-01, TM-02, TM-03; nhận một đối tượng product. */
export default function ProductCard({ product }) {
  return (
    <article className="product-card">
      <Link className="product-card-link" to={`${paths.products}/${encodeURIComponent(product.slug)}`}>
        <ProductImage key={product.image} src={product.image} alt={product.imageAlt ?? product.name} />
        <div className="product-copy">
          <h3>{product.name}</h3>
          <p className="product-price">{priceFormatter.format(product.price)}</p>
        </div>
      </Link>
    </article>
  );
}
