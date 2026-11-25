import { useId, useState } from 'react';
import StoreIcon from '../StoreIcon.jsx';

export default function ProductGallery({ product }) {
  const images = [...new Set([product.image, product.thumbnail, ...(product.images ?? [])]
    .map((image) => image?.trim()).filter((image) => Boolean(image)))];
  const [selected, setSelected] = useState(0);
  const [failedImages, setFailedImages] = useState([]);
  const panelId = useId();
  const selectedIndex = selected % Math.max(images.length, 1);
  const image = images[selectedIndex] ?? '';
  const failed = failedImages.includes(image);

  function changeImage(direction) {
    setSelected((current) => (current + direction + images.length) % images.length);
  }

  return (
    <div className="pd-gallery component:[.product-detail-page_&]:min-w-0 component:max-860:[.product-detail-page_&]:w-[min(100%,_620px)] component:max-860:[.product-detail-page_&]:[justify-self:center]"
      role="group" aria-label={`Thư viện ảnh ${product.name}`}
      onKeyDown={(event) => {
        if (images.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault();
          changeImage(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
    <figure id={panelId} className={`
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
      {images.length > 1 && [-1, 1].map((direction) => (
        <button key={direction} type="button"
          className={`pd-gallery-arrow ${direction === -1 ? 'pd-gallery-prev component:left-[12px]' : 'pd-gallery-next component:right-[12px]'}
            component:absolute component:top-1/2 component:z-[1] component:-translate-y-1/2 component:grid component:h-[44px] component:w-[44px]
            component:place-items-center component:rounded-full component:border component:border-[color:var(--pd-border)] component:bg-[color:var(--pd-card)]
            component:text-[color:var(--pd-ink)] component:shadow-sm component:hover:border-[color:var(--pd-brand)] component:hover:text-[color:var(--pd-brand)]`}
          aria-label={direction === -1 ? 'Ảnh trước' : 'Ảnh tiếp theo'} aria-controls={panelId}
          onClick={() => changeImage(direction)}>
          <span className={direction === -1 ? 'component:block component:rotate-180' : 'component:block'}>
            <StoreIcon name="arrow" size={22} />
          </span>
        </button>
      ))}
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
        aria-label={`Xem ảnh ${index + 1} của ${product.name}`} aria-pressed={selectedIndex === index}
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
`} aria-live="polite" aria-atomic="true">{images.length > 1 ? `Ảnh ${selectedIndex + 1} / ${images.length}` : 'Hình ảnh sản phẩm'} <span aria-hidden="true">·</span> TECHSTORE</p>
    </div>
  );
}
