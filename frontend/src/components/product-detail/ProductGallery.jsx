import { useState } from 'react';
import StoreIcon from '../StoreIcon.jsx';

export default function ProductGallery({ product }) {
  const images = [...new Set([product.image, product.thumbnail, ...(product.images ?? [])]
    .map((image) => image?.trim()).filter((image) => Boolean(image)))];
  const [selected, setSelected] = useState(0);
  const [failedImages, setFailedImages] = useState([]);
  const image = images[selected] ?? '';
  const failed = failedImages.includes(image);

  return (
    <div className="pd-gallery component:[.product-detail-page_&]:min-w-0 component:max-860:[.product-detail-page_&]:w-[min(100%,_620px)] component:max-860:[.product-detail-page_&]:[justify-self:center]">
    <figure className={`
detail-image-panel
  component:[.product-detail-page_&]:relative component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:[aspect-ratio:1]
  component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:place-items-center component:[.product-detail-page_&]:[overflow:hidden]
  component:[.product-detail-page_&]:[box-shadow:none] component:[.product-detail-page_&]:[padding:clamp(24px,_4vw,_56px)]
  component:[.product-detail-page_&]:[border-radius:12px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)]
  component:[.product-detail-page_&]:[background:var(--pd-surface)]
`} aria-label={`Ảnh sản phẩm ${product.name}`}>
      {image && !failed ? (
        <img
          className={`
detail-product-image
  component:[.product-detail-page_&]:block component:[.product-detail-page_&]:h-full component:[.product-detail-page_&]:min-h-0 component:[.product-detail-page_&]:w-full
  component:[.product-detail-page_&]:object-contain component:[.product-detail-page_&]:[transition:transform_220ms_ease]
  component:can-hover:[.product-detail-page_.detail-image-panel:hover_&]:[transform:scale(1.045)]
  component:motion-reduce:[.product-detail-page_.detail-image-panel:hover_&]:[transform:none]
`}
          src={image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          fetchPriority="high"
          onError={() => setFailedImages((previous) => [...previous, image])}
        />
      ) : (
        <div className={`
detail-image-placeholder
  component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:[justify-items:center] component:[.product-detail-page_&]:h-full
  component:[.product-detail-page_&]:w-full component:[.product-detail-page_&]:[align-content:center] component:[.product-detail-page_&]:text-center
  component:[.product-detail-page_&]:text-[length:14px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)] component:[.product-detail-page_&]:[gap:16px]
`} role="img" aria-label="Ảnh sản phẩm không khả dụng">
          <StoreIcon name="products" size={48} />
          <span>Ảnh sản phẩm không khả dụng</span>
        </div>
      )}
    </figure>
    {images.length > 1 && <div className={`
pd-thumbnails
  component:[.product-detail-page_&]:mt-[12px] component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:[overflow-x:auto]
  component:[.product-detail-page_&]:[padding:6px] component:[.product-detail-page_&]:[gap:10px] component:[.product-detail-page_&_button]:grid
  component:[.product-detail-page_&_button]:h-[68px] component:[.product-detail-page_&_button]:flex-[0_0_68px] component:[.product-detail-page_&_button]:place-items-center
  component:[.product-detail-page_&_button]:[transition:border-color_180ms] component:[.product-detail-page_&_button]:[padding:8px]
  component:[.product-detail-page_&_button]:[border-radius:12px] component:[.product-detail-page_&_button]:[border:2px_solid_var(--pd-border)]
  component:[.product-detail-page_&_button]:[background:var(--pd-card)] component:[.product-detail-page_&_button[aria-pressed=true]]:[border-color:var(--pd-brand)]
  component:[.product-detail-page_&_button[aria-pressed=true]]:[background:var(--pd-surface)] component:[.product-detail-page_&_img]:h-full
  component:[.product-detail-page_&_img]:w-full component:[.product-detail-page_&_img]:object-contain
`} role="group" aria-label="Chọn ảnh sản phẩm">
      {images.map((src, index) => <button type="button" key={src}
        aria-label={`Xem ảnh ${index + 1} của ${product.name}`} aria-pressed={selected === index}
        onClick={() => setSelected(index)}>
        {failedImages.includes(src) ? <StoreIcon name="products" size={24} />
          : <img src={src} alt={`Góc nhìn ${index + 1}`} loading="lazy"
            onError={() => setFailedImages((previous) => [...previous, src])} />}
      </button>)}
    </div>}
    <p className={`
pd-gallery-caption
  component:[.product-detail-page_&]:mt-[16px] component:[.product-detail-page_&]:text-center component:[.product-detail-page_&]:text-[length:12px]
  component:[.product-detail-page_&]:text-[color:var(--pd-muted)] component:[.product-detail-page_&_span]:pl-[8px] component:[.product-detail-page_&_span]:pr-[8px]
`}>Hình ảnh sản phẩm <span aria-hidden="true">·</span> TECHSTORE</p>
    </div>
  );
}
