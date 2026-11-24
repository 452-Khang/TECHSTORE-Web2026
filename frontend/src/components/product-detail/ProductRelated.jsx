import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../products/ProductCard.jsx';
import StoreIcon from '../StoreIcon.jsx';
import { ProductService } from '../../services/ProductService.js';
import { paths } from '../../config/storefront.js';

export default function ProductRelated({ categoryId, productId }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    setItems([]);
    if (!categoryId) return;
    const controller = new AbortController();
    const options = { signal: controller.signal, brands: [] };
    ProductService.search('', categoryId, '', '', 'newest', 1, options)
      .then((result) => {
        if (!controller.signal.aborted) {
          setItems(result.items.filter((item) => String(item.id) !== String(productId)).slice(0, 4));
        }
      }).catch(() => { /* Related products are optional; purchasing remains available. */ });
    return () => controller.abort();
  }, [categoryId, productId]);

  if (!items.length) return null;
  return <section className={`
detail-section pd-related
  component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[padding:clamp(18px,_2.5vw,_28px)] component:[.product-detail-page_&]:[border-radius:12px]
  component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:[.product-detail-page_&_h2]:relative component:[.product-detail-page_&_h2]:pl-[16px] component:[.product-detail-page_&_h2]:text-[length:clamp(19px,_2vw,_23px)]
  component:[.product-detail-page_&_h2]:text-[color:var(--pd-ink)] component:[.product-detail-page_&_h2]:[line-height:1.4]
  component:[.product-detail-page_&_h2]:[font-weight:700] component:[.product-detail-page_&_h2]:[--tw-tracking:-.4px] component:[.product-detail-page_&_h2]:tracking-[-.4px]
  component:[.product-detail-page_&_h2]:[margin:0_0_20px_0] component:[.product-detail-page_&_h2::before]:absolute component:[.product-detail-page_&_h2::before]:top-[3px]
  component:[.product-detail-page_&_h2::before]:bottom-[3px] component:[.product-detail-page_&_h2::before]:left-0 component:[.product-detail-page_&_h2::before]:w-[4px]
  component:[.product-detail-page_&_h2::before]:[content:''] component:[.product-detail-page_&_h2::before]:[border-radius:4px]
  component:[.product-detail-page_&_h2::before]:[background:var(--pd-yellow)] component:max-479:[.product-detail-page_&]:[padding:18px_10px_18px_10px]
  component:max-479:[.product-detail-page_&]:[border-radius:12px]
`} aria-labelledby="pd-related-title">
    <div className={`
pd-related-heading
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-wrap component:[.product-detail-page_&]:items-center
  component:[.product-detail-page_&]:mb-[24px] component:[.product-detail-page_&]:justify-between component:[.product-detail-page_&]:[gap:12px]
  component:[.product-detail-page_&_h2]:mb-0 component:[.product-detail-page_&_a]:text-[length:12px] component:[.product-detail-page_&_a]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&_a]:[line-height:20px]
`}>
      <h2 id="pd-related-title">Có thể bạn cũng thích</h2>
      <Link to={`${paths.products}?${new URLSearchParams({ categoryId })}`}>Xem cùng danh mục <StoreIcon name="arrow" size={14} /></Link>
    </div>
    <ul className={`
product-grid pd-related-grid
  component:mt-[20px] component:grid component:[gap:20px] component:[&_>_li]:min-w-0 component:max-767:mt-[16px] component:max-767:[gap:14px]
  component:[.product-detail-page_&]:mt-0 component:[.product-detail-page_&]:grid-cols-[repeat(4,_minmax(0,_1fr))]
  component:max-1023:[.product-detail-page_&]:grid-cols-[repeat(2,_minmax(0,_1fr))] component:max-479:[.product-detail-page_&]:[gap:10px]
`}>
      {items.map((item) => <li key={item.id}><ProductCard product={item} /></li>)}
    </ul>
  </section>;
}
