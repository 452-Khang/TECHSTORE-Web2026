import { useState } from 'react';
import StoreIcon from '../StoreIcon.jsx';
import type { ProductDetailData } from './productDetailTypes.js';

export default function ProductGallery({ product }: { product: ProductDetailData }) {
  const images = [...new Set([product.image, product.thumbnail, ...(product.images ?? [])]
    .map((image) => image?.trim()).filter((image): image is string => Boolean(image)))];
  const [selected, setSelected] = useState(0);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const image = images[selected] ?? '';
  const failed = failedImages.includes(image);

  return (
    <div className="pd-gallery">
    <figure className="detail-image-panel" aria-label={`Ảnh sản phẩm ${product.name}`}>
      {image && !failed ? (
        <img
          className="detail-product-image"
          src={image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          fetchPriority="high"
          onError={() => setFailedImages((previous) => [...previous, image])}
        />
      ) : (
        <div className="detail-image-placeholder" role="img" aria-label="Ảnh sản phẩm không khả dụng">
          <StoreIcon name="products" size={48} />
          <span>Ảnh sản phẩm không khả dụng</span>
        </div>
      )}
    </figure>
    {images.length > 1 && <div className="pd-thumbnails" role="group" aria-label="Chọn ảnh sản phẩm">
      {images.map((src, index) => <button type="button" key={src}
        aria-label={`Xem ảnh ${index + 1} của ${product.name}`} aria-pressed={selected === index}
        onClick={() => setSelected(index)}>
        {failedImages.includes(src) ? <StoreIcon name="products" size={24} />
          : <img src={src} alt={`Góc nhìn ${index + 1}`} loading="lazy"
            onError={() => setFailedImages((previous) => [...previous, src])} />}
      </button>)}
    </div>}
    <p className="pd-gallery-caption">Hình ảnh sản phẩm <span aria-hidden="true">·</span> TECHSTORE</p>
    </div>
  );
}
