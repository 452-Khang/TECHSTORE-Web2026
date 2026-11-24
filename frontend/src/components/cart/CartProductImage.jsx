import { useState } from 'react';
import ImagePlaceholder from '../ImagePlaceholder.jsx';

export default function CartProductImage({ src, name }) {
  const [failed, setFailed] = useState(false);
  return <div className={`
cart-product-image
  component:grid component:h-[84px] component:w-[72px] component:shrink-[0] component:place-items-center component:text-[color:#505050] component:[border-radius:8px]
  component:[background:#f1f1f1] component:max-1199:h-[76px] component:max-1199:w-[56px] component:max-1023:h-[84px] component:max-1023:w-[72px] override:[.cart-view_&]:grid
  override:[.cart-view_&]:h-[96px] override:[.cart-view_&]:w-[96px] override:[.cart-view_&]:shrink-[0] override:[.cart-view_&]:place-items-center
  override:[.cart-view_&]:[overflow:hidden] override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&]:[border-radius:8px]
  override:[.cart-view_&]:[background:var(--cart-surface)] override:[.cart-view_&_>_img]:block override:[.cart-view_&_>_img]:h-full override:[.cart-view_&_>_img]:w-full
  override:[.cart-view_&_>_img]:object-contain override:[.cart-view_&_>_img]:[background:var(--cart-surface)] override:min-1024-max-1199:[.cart-view_&]:h-[88px]
  override:min-1024-max-1199:[.cart-view_&]:w-[88px] override:max-767:[.cart-view_&]:[grid-column:1] override:max-767:[.cart-view_&]:[grid-row:1_/_span_2]
  override:max-767:[.cart-view_&]:h-[96px] override:max-767:[.cart-view_&]:w-[96px] override:[&_img]:h-full override:[&_img]:w-full override:[&_img]:object-contain
  override:[&_img]:[border-radius:inherit] override:[&_img]:[background:white] override:[.co-page_.checkout-items_&]:grid override:[.co-page_.checkout-items_&]:h-[64px]
  override:[.co-page_.checkout-items_&]:w-[64px] override:[.co-page_.checkout-items_&]:place-items-center override:[.co-page_.checkout-items_&]:[overflow:hidden]
  override:[.co-page_.checkout-items_&]:[border-radius:8px] override:[.co-page_.checkout-items_&]:[background:var(--co-surface)]
  override:[.co-page_.checkout-items_&_img]:block override:[.co-page_.checkout-items_&_img]:h-full override:[.co-page_.checkout-items_&_img]:w-full
  override:[.co-page_.checkout-items_&_img]:object-contain override:[.co-page_.checkout-items_&_img]:[background:var(--co-surface)]
`}>{src && !failed
    ? <img src={src} alt={name} width="72" height="84" loading="lazy" onError={() => setFailed(true)} />
    : <ImagePlaceholder label="Chưa có ảnh" />}</div>;
}
