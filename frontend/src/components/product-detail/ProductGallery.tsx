import { useState } from 'react';
import type { ProductDetailData } from './productDetailTypes.js';

export default function ProductGallery({ product }: { product: ProductDetailData }) {
  const [failed, setFailed] = useState(false);
  const image = product.image || product.thumbnail || product.images?.[0] || '';

  return (
    <figure className="detail-image-panel" aria-label={`Ảnh sản phẩm ${product.name}`}>
      {image && !failed ? (
        <img
          className="detail-product-image"
          src={image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          fetchPriority="high"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="detail-image-placeholder" role="img" aria-label="Ảnh sản phẩm không khả dụng">
          Ảnh sản phẩm không khả dụng
        </div>
      )}
    </figure>
  );
}
