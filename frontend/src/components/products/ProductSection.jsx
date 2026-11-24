import { Link } from 'react-router-dom';
import ProductCard from './ProductCard.jsx';

export default function ProductSection({ id, title, description, products, viewAllTo, actionLabel, maxRows }) {
  const rowLimit = maxRows === 1 || maxRows === 2 ? maxRows : null;
  return (
    <section className={`
home-products
  component:mt-[48px] component:max-767:mt-[32px] component:[.home-page-after-hero_&]:mt-[56px] component:[.home-page-after-hero_&]:pt-[28px]
  component:[.home-page-after-hero_&]:[border-top-width:1px] component:[.home-page-after-hero_&]:[border-top-style:solid]
  component:[.home-page-after-hero_&]:[border-top-color:#eeece7] component:max-767:[.home-page-after-hero_&]:mt-[36px] component:max-767:[.home-page-after-hero_&]:pt-[22px]
`} aria-labelledby={`${id}-title`}>
      <div className={`
section-heading flex items-center justify-between
  component:flex component:min-h-[28px] component:items-start component:justify-between component:[gap:16px] component:max-767:items-start component:max-767:[gap:10px]
`}>
        <div><h2 id={`${id}-title`} className={(`section-title${description ? '' : ' section-title-marked'}` || '') + " component:text-[length:22px] component:[line-height:30px] component:[font-weight:700] component:[--tw-tracking:-.4px] component:tracking-[-.4px] component:[&:where(.section-title-marked)]:flex component:[&:where(.section-title-marked)]:items-center component:[&:where(.section-title-marked)]:[gap:10px] component:[&:where(.section-title-marked)::before]:h-[23px] component:[&:where(.section-title-marked)::before]:w-[4px] component:[&:where(.section-title-marked)::before]:shrink-[0] component:[&:where(.section-title-marked)::before]:[content:''] component:[&:where(.section-title-marked)::before]:[border-radius:1px] component:[&:where(.section-title-marked)::before]:[background:#7d7d7d] component:max-767:text-[length:18px] component:max-767:[line-height:26px] component:max-767:[&:where(.section-title-marked)]:[gap:8px] component:max-767:[&:where(.section-title-marked)::before]:h-[19px] component:max-767:[&:where(.section-title-marked)::before]:w-[3px] component:[.home-page-after-hero_&]:text-[length:21px] component:[.home-page-after-hero_&]:[--tw-tracking:-.45px] component:[.home-page-after-hero_&]:tracking-[-.45px] component:[.home-page-after-hero_&]:text-[color:#242424] component:[.home-page-after-hero_&:where(.section-title-marked)::before]:hidden component:max-767:[.home-page-after-hero_&]:text-[length:18px]"}>{title}</h2>
          {description && <p className="section-description component:mt-[2px] component:text-[length:13px] component:text-[color:var(--color-muted)] component:[line-height:20px] component:max-767:text-[length:12px]">{description}</p>}
        </div>
        {viewAllTo && (
          <Link className={`
view-all
  component:inline-flex component:min-h-[36px] component:items-center component:text-[length:12px] component:text-[color:var(--color-ink)] component:[font-weight:500]
  component:whitespace-nowrap component:[gap:8px] component:[&:hover]:text-[color:var(--color-brand)] component:[&:hover]:underline-offset-[4px]
  component:[&:hover]:[text-decoration-line:underline] component:[&:hover]:[text-decoration-style:solid] component:[&:hover]:[text-decoration-color:currentColor]
  component:[&:hover]:[text-decoration-thickness:auto] component:max-767:[.section-heading_&]:min-h-[26px] component:max-767:[.section-heading_&]:text-[length:11px]
  component:max-767:[.section-heading_&]:[gap:4px] component:[.home-page-after-hero_&]:text-[color:#565650] component:[.home-page-after-hero_&:hover]:text-[color:#202020]
  override:[.cart-view_.cart-error_&]:text-[color:var(--cart-brand)] override:[.co-page_.co-summary-heading_&]:min-h-[32px]
  override:[.co-page_.co-summary-heading_&]:text-[length:12px] override:[.co-page_.co-summary-heading_&]:text-[color:var(--co-brand)]
  override:[.co-page_.co-summary-heading_&]:[line-height:20px]
`} to={viewAllTo} aria-label={`Xem tất cả ${title.toLocaleLowerCase('vi-VN')}`}>
            Xem tất cả <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      {products.length ? <ul className={(`product-grid home-product-grid${rowLimit ? ` home-product-grid-rows-${rowLimit}` : ''}` || '') + " component:mt-[20px] component:grid component:grid-cols-[repeat(4,_minmax(0,_1fr))] component:[gap:20px] component:[&_>_li]:min-w-0 component:max-1023:grid-cols-[repeat(2,_minmax(0,_1fr))] component:max-1023:[&:where(.home-product-grid-rows-1)_>_li:nth-child(n_+_3)]:hidden component:max-1023:[&:where(.home-product-grid-rows-2)_>_li:nth-child(n_+_5)]:hidden component:max-767:mt-[16px] component:max-767:[gap:14px] component:max-479:grid-cols-[minmax(0,_1fr)] component:max-479:[&:where(.home-product-grid-rows-1)_>_li:nth-child(n_+_2)]:hidden component:max-479:[&:where(.home-product-grid-rows-2)_>_li:nth-child(n_+_3)]:hidden"}>
        {(rowLimit ? products.slice(0, rowLimit * 4) : products).map((product) => (
          <li key={product.id}>
            <ProductCard product={product} actionLabel={actionLabel} />
          </li>
        ))}
      </ul> : <p className="section-description mt-4 component:mt-[2px] component:text-[length:13px] component:text-[color:var(--color-muted)] component:[line-height:20px] component:max-767:text-[length:12px]" role="status">Chưa có sản phẩm trong danh mục này.</p>}
    </section>
  );
}
