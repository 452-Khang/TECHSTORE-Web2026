import { Link } from 'react-router-dom';
import ProductSection from '../components/products/ProductSection.jsx';
import { paths } from '../config/storefront.js';
import { catalogPathForHomeCategory, isMainHomeCategory, homeCategoryPath } from '../data/homeCatalog.js';
import HomeCatalogStatus from '../components/products/HomeCatalogStatus.jsx';

export default function HomeCategoryView({ slug, catalog }) {
  const { categories, status } = catalog;
  const showAll = slug === 'tat-ca';
  const showOther = slug === 'san-pham-khac';
  const selected = categories.find((category) => category.slug === slug);
  const visibleCategories = showOther
    ? categories.filter((category) => !isMainHomeCategory(category))
    : showAll ? categories : selected ? [selected] : [];
  const title = showOther ? 'Sản phẩm khác' : selected?.name ?? 'Sản phẩm theo danh mục';

  return (
    <div className={`
store-container home-page
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:pt-[28px] component:pb-[160px]
  component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)] component:max-767:pt-[20px] component:max-767:pb-[60px]
  component:[&.home-page-after-hero]:pt-0
`}>
      <nav className={`
breadcrumb
  component:flex component:flex-wrap component:text-[length:12px] component:text-[color:var(--color-muted)] component:[line-height:22px] component:[gap:12px]
  component:[&_a:hover]:text-[color:var(--color-brand)] component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[line-height:22px]
  component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&_a]:text-[color:var(--cart-brand)]
  override:[.cart-view_&_a:hover]:text-[color:var(--cart-brand-hover)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:text-[color:var(--co-muted)]
`} aria-label="Đường dẫn">
        <Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>
      <header className={`
catalog-heading
  component:mt-[14px] component:[&_h1]:text-[length:27px] component:[&_h1]:[line-height:38px] component:[&_h1]:[font-weight:700] component:[&_h1]:[--tw-tracking:-.5px]
  component:[&_h1]:tracking-[-.5px] component:[&_p]:mt-[4px] component:[&_p]:[line-height:24px] component:[&_p]:text-[color:var(--color-muted)]
  component:max-767:[&_h1]:text-[length:24px] component:max-767:[&_h1]:[line-height:34px]
`}>
        <h1>{title}</h1>
      </header>
      <nav className="mt-6 flex flex-wrap gap-3" aria-label="Chọn danh mục trên trang chủ">
        <Link className={`
logout-button
  component:min-h-[40px] component:shrink-[0] component:text-[length:13px] component:text-[color:#172133] component:[line-height:22px] component:[font-weight:600]
  component:[padding:8px_14px_8px_14px] component:[border-radius:6px] component:[border:1px_solid_#17213333] component:[&:hover]:[background:#ffffff50]
  component:[&:disabled]:[cursor:wait] component:[&:disabled]:opacity-[.7] override:[.admin-shell_&]:text-[color:var(--color-brand)]
  override:[.admin-shell_&]:[border-color:var(--color-line)] override:[.admin-access-page_&]:text-[color:var(--color-brand)]
  override:[.admin-access-page_&]:[border-color:var(--color-line)] override:[.admin-shell_&:hover]:[background:var(--color-hero)]
  override:[.admin-access-page_&:hover]:[background:var(--color-hero)]
`} to={homeCategoryPath('tat-ca')} aria-current={showAll ? 'page' : undefined}>Tất cả danh mục</Link>
        {categories.map((category) => (
          <Link className={`
logout-button
  component:min-h-[40px] component:shrink-[0] component:text-[length:13px] component:text-[color:#172133] component:[line-height:22px] component:[font-weight:600]
  component:[padding:8px_14px_8px_14px] component:[border-radius:6px] component:[border:1px_solid_#17213333] component:[&:hover]:[background:#ffffff50]
  component:[&:disabled]:[cursor:wait] component:[&:disabled]:opacity-[.7] override:[.admin-shell_&]:text-[color:var(--color-brand)]
  override:[.admin-shell_&]:[border-color:var(--color-line)] override:[.admin-access-page_&]:text-[color:var(--color-brand)]
  override:[.admin-access-page_&]:[border-color:var(--color-line)] override:[.admin-shell_&:hover]:[background:var(--color-hero)]
  override:[.admin-access-page_&:hover]:[background:var(--color-hero)]
`} key={category.id} to={catalogPathForHomeCategory(category)}>{category.name}</Link>
        ))}
      </nav>

      <HomeCatalogStatus {...catalog} empty={(showAll || showOther) && visibleCategories.length === 0} />
      {visibleCategories.map((category) => (
        <ProductSection key={category.id} id={`danh-muc-${category.slug}`} title={category.name.toLocaleUpperCase('vi-VN')}
          products={category.products}
          description={`${category.totalCount} sản phẩm`}
          viewAllTo={catalogPathForHomeCategory(category)} />
      ))}
      {status === 'success' && !showAll && !showOther && !selected && <section className={`
catalog-empty
  component:mt-[20px] component:text-center component:[padding:48px_24px_48px_24px] component:[border-radius:12px] component:[border:1px_solid_var(--color-line)]
  component:[background:var(--color-surface)] component:[&_h3]:text-[length:21px] component:[&_h3]:[line-height:30px] component:[&_h3]:[font-weight:600]
  component:[&_p]:mt-[10px] component:[&_p]:[line-height:24px] component:[&_p]:text-[color:var(--color-muted)] component:max-767:[padding:32px_20px_32px_20px]
`} aria-labelledby="home-category-empty-title">
        <h2 id="home-category-empty-title">Không tìm thấy danh mục</h2>
        <p>Chọn một danh mục ở trên hoặc quay về trang chủ.</p>
        <Link className={`
primary-button
  component:inline-flex component:min-h-[44px] component:items-center component:justify-center component:text-[length:14px] component:text-[color:white]
  component:[line-height:22px] component:[font-weight:600] component:[transition:background_.15s] component:[padding:11px_24px_11px_24px] component:[border-radius:7px]
  component:[border:1px_solid_transparent] component:[gap:12px] component:[background:#242424] component:[&:hover]:[background:#414141] component:[&:disabled]:[cursor:wait]
  component:[&:disabled]:opacity-[.65] component:[.hero-copy_&]:mt-[28px] component:[.hero-copy_&]:min-h-[42px] component:[.hero-copy_&]:text-[length:12px]
  component:[.hero-copy_&]:[padding:9px_14px_9px_14px] component:[.catalog-filters_&]:mt-[4px] component:[.catalog-filters_&]:min-h-[40px]
  component:[.catalog-filters_&]:text-[length:13px] component:[.catalog-filters_&]:[padding:8px_12px_8px_12px] component:[.catalog-empty_&]:mt-[24px]
  component:[.integration-panel_&]:mt-[28px] component:[.cart-empty_>_&]:min-w-[220px] component:[.cart-empty_>_&]:text-[length:13px]
  component:max-767:[.cart-empty_>_&]:w-full component:max-767:[.cart-empty_>_&]:min-w-0 override:[.cart-view_&]:min-h-[48px] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:text-[color:var(--cart-card)] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[font-weight:600]
  override:[.cart-view_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.cart-view_&]:[border-radius:10px]
  override:[.cart-view_&]:[border:1px_solid_var(--cart-brand)] override:[.cart-view_&]:[background:var(--cart-brand)]
  override:[.cart-view_&:hover:enabled]:[border-color:var(--cart-brand-hover)] override:[.cart-view_&:hover:enabled]:[background:var(--cart-brand-hover)]
  override:[.cart-view_a&:hover]:[border-color:var(--cart-brand-hover)] override:[.cart-view_a&:hover]:[background:var(--cart-brand-hover)]
  override:[.cart-view_&:active]:[transform:translateY(1px)] override:motion-reduce:[.cart-view_&:active]:[transform:none] override:[.co-page_&]:min-h-[48px]
  override:[.co-page_&]:text-[length:14px] override:[.co-page_&]:text-[color:var(--co-card)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:[font-weight:600]
  override:[.co-page_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.co-page_&]:[padding:11px_16px_11px_16px]
  override:[.co-page_&]:[border-radius:10px] override:[.co-page_&]:[border:1px_solid_var(--co-brand)] override:[.co-page_&]:[background:var(--co-brand)]
  override:[.co-page_&:hover:enabled]:text-[color:var(--co-card)] override:[.co-page_&:hover:enabled]:[border-color:var(--co-brand-hover)]
  override:[.co-page_&:hover:enabled]:[background:var(--co-brand-hover)] override:[.co-page_a&:hover]:text-[color:var(--co-card)]
  override:[.co-page_a&:hover]:[border-color:var(--co-brand-hover)] override:[.co-page_a&:hover]:[background:var(--co-brand-hover)]
  override:[.co-page_&:active:enabled]:[transform:translateY(1px)] override:[.co-page_&:disabled]:[cursor:not-allowed]
  override:[.co-page_&:disabled]:text-[color:var(--co-disabled)] override:[.co-page_&:disabled]:opacity-[1] override:[.co-page_&:disabled]:[border-color:var(--co-border)]
  override:[.co-page_&:disabled]:[background:var(--co-surface)] override:motion-reduce:[.co-page_&:active:enabled]:[transform:none]
  override:[.admin-shell_&]:[background:var(--color-brand)] override:[.admin-access-page_&]:[background:var(--color-brand)]
  override:[.admin-shell_&:hover]:[background:#1d4ed8] override:[.admin-access-page_&:hover]:[background:#1d4ed8]
  override:[.category-form-actions_&]:[padding:10px_18px_10px_18px] override:[.product-actions_&]:[padding:10px_16px_10px_16px]
  override:[.product-actions_&]:[border-radius:7px] override:[.admin-users-search_&]:min-h-[40px] override:[.admin-users-search_&]:text-[length:13px]
  override:[.admin-users-search_&]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&]:min-h-[44px] override:[.profile-card_&]:self-start
`} to={paths.home}>Về trang chủ</Link>
      </section>}
    </div>
  );
}
