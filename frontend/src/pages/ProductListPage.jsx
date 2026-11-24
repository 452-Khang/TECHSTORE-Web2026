import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard.jsx';
import ProductFilter from '../components/products/ProductFilter.jsx';
import StoreIcon from '../components/StoreIcon.jsx';
import { paths } from '../config/storefront.js';
import { ProductService } from '../services/ProductService.js';
import { catalogSearchParams, productPageSize, productSortOptions, readCatalogQuery, validateCatalogQuery } from '../services/catalogQuery.js';


export default function ProductListPage() {
  const [params, setParams] = useSearchParams();
  const query = readCatalogQuery(params);
  const [categoryState, setCategoryState] = useState({ status: 'loading', items: [] });
  const [categoryRetry, setCategoryRetry] = useState(0);
  const [brandState, setBrandState] = useState({ status: 'loading', items: [] });
  const [brandRetry, setBrandRetry] = useState(0);
  const [searchRetry, setSearchRetry] = useState(0);
  const [result, setResult] = useState(null);
  const category = query.categoryId
    ? categoryState.items.find((item) => item.id === query.categoryId)
    : categoryState.items.find((item) => item.slug === query.categorySlug);
  const resolvedQuery = { ...query, categoryId: query.categoryId || category?.id || '' };
  const waitingForCategory = !query.categoryId && Boolean(query.categorySlug) && categoryState.status === 'loading';
  const categoryError = !query.categoryId && query.categorySlug && !category && !waitingForCategory
    ? categoryState.status === 'error'
      ? 'Chưa tải được danh mục. Vui lòng thử tải lại danh mục.'
      : 'Danh mục trong đường dẫn không tồn tại. Hãy chọn danh mục khác hoặc xóa bộ lọc.'
    : '';
  const queryError = validateCatalogQuery(resolvedQuery) || categoryError;
  const { keyword, categoryId, brands, minPrice, maxPrice, sort, page } = resolvedQuery;
  const brandsKey = JSON.stringify(brands);
  const requestKey = JSON.stringify([keyword, categoryId, brandsKey, minPrice, maxPrice, sort, page, waitingForCategory, queryError]);
  const currentResult = result?.key === requestKey ? result : null;
  const loading = !queryError && (!currentResult || currentResult.status === 'loading');
  const data = currentResult?.status === 'success' && !queryError ? currentResult.data : null;
  const error = queryError || (currentResult?.status === 'error' ? currentResult.error : '');
  const pageCount = data ? Math.max(1, Math.ceil(data.totalCount / productPageSize)) : 1;
  const title = keyword ? 'Kết quả tìm kiếm' : category?.name || 'Tất cả sản phẩm';

  useEffect(() => {
    const controller = new AbortController();
    setCategoryState({ status: 'loading', items: [] });
    ProductService.getCategories({ signal: controller.signal }).then((items) => {
      if (!controller.signal.aborted) setCategoryState({ status: 'success', items });
    }).catch((error) => {
      if (!controller.signal.aborted) setCategoryState({ status: 'error', items: [], error: error.message });
    });
    return () => controller.abort();
  }, [categoryRetry]);

  useEffect(() => {
    const controller = new AbortController();
    setBrandState({ status: 'loading', items: [] });
    ProductService.getBrands({ signal: controller.signal }).then((items) => {
      if (!controller.signal.aborted) setBrandState({ status: 'success', items });
    }).catch((error) => {
      if (!controller.signal.aborted) setBrandState({ status: 'error', items: [], error: error.message });
    });
    return () => controller.abort();
  }, [brandRetry]);

  useEffect(() => {
    if (queryError || waitingForCategory) return;
    const controller = new AbortController();
    setResult({ key: requestKey, status: 'loading' });
    ProductService.search(keyword, categoryId, minPrice, maxPrice, sort, page, { signal: controller.signal, brands: JSON.parse(brandsKey) }).then((data) => {
      if (!controller.signal.aborted) setResult({ key: requestKey, status: 'success', data });
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ key: requestKey, status: 'error', error: error.message });
    });
    return () => controller.abort();
  }, [requestKey, keyword, categoryId, brandsKey, minPrice, maxPrice, sort, page, queryError, waitingForCategory, searchRetry]);

  useEffect(() => {
    document.title = `${title} | TECHSTORE`;
    return () => { document.title = 'TECHSTORE'; };
  }, [title]);

  function pageTo(nextPage) {
    return `${paths.products}?${catalogSearchParams(resolvedQuery, { page: nextPage })}`;
  }

  const pages = [...new Set([1, ...Array.from({ length: 5 }, (_, index) => page - 2 + index), pageCount])]
    .filter((number) => number >= 1 && number <= pageCount).sort((a, b) => a - b);

  return (
    <div className={`
store-container catalog-page catalog-page-popover
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:pt-[24px] component:pb-[28px]
  component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)] component:max-767:pt-[20px] component:max-767:pb-[32px]
`}>
      <nav className={`
breadcrumb
  component:flex component:flex-wrap component:text-[length:12px] component:text-[color:var(--color-muted)] component:[line-height:22px] component:[gap:12px]
  component:[&_a:hover]:text-[color:var(--color-brand)] component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[line-height:22px]
  component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&_a]:text-[color:var(--cart-brand)]
  override:[.cart-view_&_a:hover]:text-[color:var(--cart-brand-hover)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:text-[color:var(--co-muted)]
`} aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Sản phẩm</span></nav>
      <header className={`
catalog-heading
  component:mt-[14px] component:[&_h1]:text-[length:27px] component:[&_h1]:[line-height:38px] component:[&_h1]:[font-weight:700] component:[&_h1]:[--tw-tracking:-.5px]
  component:[&_h1]:tracking-[-.5px] component:[&_p]:mt-[4px] component:[&_p]:[line-height:24px] component:[&_p]:text-[color:var(--color-muted)]
  component:max-767:[&_h1]:text-[length:24px] component:max-767:[&_h1]:[line-height:34px]
`}>
        <h1>{title}</h1>
        {keyword && <p className="catalog-query component:[.catalog-heading_&]:mt-[8px] component:[.catalog-heading_&]:[overflow-wrap:anywhere] component:[.catalog-heading_&]:text-[color:var(--color-ink)]">Từ khóa: <strong>{keyword}</strong></p>}
      </header>

      <div className={`
catalog-layout
  component:mt-[18px] component:grid component:grid-cols-[272px_minmax(0,_1fr)] component:[align-items:start] component:[gap:24px]
  component:max-1199:grid-cols-[240px_minmax(0,_1fr)] component:max-1023:grid-cols-[210px_minmax(0,_1fr)] component:max-1023:[gap:20px] component:max-767:mt-[20px]
  component:max-767:grid-cols-[minmax(0,_1fr)] component:max-767:[gap:24px] override:[.catalog-page-popover_&]:mt-[22px] override:[.catalog-page-popover_&]:block
`}>
        <section className="catalog-results component:min-w-0" aria-labelledby="catalog-results-title" aria-busy={loading}>
          <h2 id="catalog-results-title" className="sr-only">Danh sách sản phẩm</h2>
          <div className={`
catalog-filter-bar
  override:flex override:flex-wrap override:items-center override:pb-[18px] override:[border-bottom-width:1px] override:[border-bottom-style:solid]
  override:[border-bottom-color:#ededed] override:[gap:10px] override:[&_select]:min-h-[44px] override:[&_select]:max-w-full override:[&_select]:bg-[color:white]
  override:[&_select]:text-[length:13px] override:[&_select]:text-[color:#404040] override:[&_select]:[padding:10px_34px_10px_12px] override:[&_select]:[border-radius:8px]
  override:[&_select]:[border:1px_solid_#d4d4d4] override:max-767:[gap:8px]
`}>
            <ProductFilter value={{ brands, minPrice, maxPrice }} brands={brandState.items}
              brandsLoading={brandState.status === 'loading'} brandsError={brandState.error}
              onRetryBrands={() => setBrandRetry((value) => value + 1)}
              onApply={(filters) => setParams(catalogSearchParams(resolvedQuery, { ...filters, page: 1 }))} />
            <label className="catalog-category-select override:max-767:min-w-0 override:max-767:flex-[1] override:max-767:[&_select]:w-full"><span className="sr-only">Danh mục sản phẩm</span>
              <select id="catalog-category" value={categoryId} disabled={categoryState.status !== 'success'}
                onChange={(event) => setParams(catalogSearchParams(resolvedQuery, { categoryId: event.target.value, categorySlug: '', page: 1 }))}>
                <option value="">Tất cả danh mục</option>
                {categoryId && !categoryState.items.some((item) => item.id === categoryId) && <option value={categoryId}>Danh mục #{categoryId}</option>}
                {categoryState.items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className={`
catalog-sort
  component:[&_select]:min-h-[40px] component:[&_select]:w-full component:[&_select]:min-w-0 component:[&_select]:text-[length:13px]
  component:[&_select]:text-[color:var(--color-ink)] component:[&_select]:[padding:9px_14px_9px_14px] component:[&_select]:[border-radius:6px]
  component:[&_select]:[border:1px_solid_#c9c9c9] component:[&_select]:[background:white] component:w-[258px] component:max-w-full
  component:max-767:[&_select]:text-[length:13px] component:max-767:w-auto component:max-767:max-w-[240px] component:max-767:flex-[1] component:max-479:w-full
  component:max-479:max-w-none component:max-479:flex-[auto] override:[.catalog-filter-bar_&]:ml-auto override:max-767:[.catalog-filter-bar_&]:ml-0
  override:max-767:[.catalog-filter-bar_&]:w-full override:max-767:[.catalog-filter-bar_&_select]:w-full
`}><span className="sr-only">Sắp xếp sản phẩm</span>
              <select id="catalog-sort" name="sort" value={sort}
                onChange={(event) => setParams(catalogSearchParams(resolvedQuery, { sort: event.target.value, page: 1 }))}>
                {productSortOptions.map(({ value, label }) => <option key={value} value={value}>Sắp xếp: {label}</option>)}
              </select>
            </label>
          </div>
          {categoryState.status === 'error' && <div className="catalog-filter-error my-3 component:text-[length:12px] component:text-[color:#b91c1c] component:[line-height:21px] component:[overflow-wrap:anywhere]" role="alert"><p>{categoryState.error}</p><button type="button" className={`
view-all
  component:inline-flex component:min-h-[36px] component:items-center component:text-[length:12px] component:text-[color:var(--color-ink)] component:[font-weight:500]
  component:whitespace-nowrap component:[gap:8px] component:[&:hover]:text-[color:var(--color-brand)] component:[&:hover]:underline-offset-[4px]
  component:[&:hover]:[text-decoration-line:underline] component:[&:hover]:[text-decoration-style:solid] component:[&:hover]:[text-decoration-color:currentColor]
  component:[&:hover]:[text-decoration-thickness:auto] component:max-767:[.section-heading_&]:min-h-[26px] component:max-767:[.section-heading_&]:text-[length:11px]
  component:max-767:[.section-heading_&]:[gap:4px] component:[.home-page-after-hero_&]:text-[color:#565650] component:[.home-page-after-hero_&:hover]:text-[color:#202020]
  override:[.cart-view_.cart-error_&]:text-[color:var(--cart-brand)] override:[.co-page_.co-summary-heading_&]:min-h-[32px]
  override:[.co-page_.co-summary-heading_&]:text-[length:12px] override:[.co-page_.co-summary-heading_&]:text-[color:var(--co-brand)]
  override:[.co-page_.co-summary-heading_&]:[line-height:20px]
`} onClick={() => setCategoryRetry((value) => value + 1)}>Thử tải lại danh mục</button></div>}
          {!queryError && (brands.length > 0 || minPrice !== '' || maxPrice !== '') && <div className={`
catalog-active-filters
  override:mt-[16px] override:flex override:flex-wrap override:[gap:8px] override:[&_button]:inline-flex override:[&_button]:min-h-[32px] override:[&_button]:items-center
  override:[&_button]:text-[length:12px] override:[&_button]:[overflow-wrap:anywhere] override:[&_button]:text-[color:#b91c1c]
  override:[&_button]:[padding:5px_10px_5px_10px] override:[&_button]:[border-radius:6px] override:[&_button]:[border:1px_solid_#fecaca] override:[&_button]:[gap:8px]
  override:[&_button]:[background:#fff5f5]
`} aria-label="Bộ lọc đang áp dụng">
            {brands.map((brand) => <button key={brand} type="button" onClick={() => setParams(catalogSearchParams(resolvedQuery, { brands: brands.filter((item) => item !== brand), page: 1 }))} aria-label={`Bỏ lọc ${brand}`}>
              {brand}<StoreIcon name="close" size={13} />
            </button>)}
            {(minPrice !== '' || maxPrice !== '') && <button type="button" onClick={() => setParams(catalogSearchParams(resolvedQuery, { minPrice: '', maxPrice: '', page: 1 }))} aria-label="Bỏ lọc khoảng giá">
              {minPrice !== '' ? `${Number(minPrice).toLocaleString('vi-VN')} ₫` : '0 ₫'} – {maxPrice !== '' ? `${Number(maxPrice).toLocaleString('vi-VN')} ₫` : 'Không giới hạn'}<StoreIcon name="close" size={13} />
            </button>}
            <button className={`
catalog-reset-filters
  override:[.catalog-active-filters_&]:text-[color:#737373] override:[.catalog-active-filters_&]:underline-offset-[3px]
  override:[.catalog-active-filters_&]:[text-decoration-line:underline] override:[.catalog-active-filters_&]:[text-decoration-style:solid]
  override:[.catalog-active-filters_&]:[text-decoration-color:currentColor] override:[.catalog-active-filters_&]:[text-decoration-thickness:auto]
  override:[.catalog-active-filters_&]:[border-color:transparent] override:[.catalog-active-filters_&]:[background:transparent]
`} type="button" onClick={() => setParams(catalogSearchParams(resolvedQuery, { brands: [], minPrice: '', maxPrice: '', page: 1 }))}>Xóa bộ lọc</button>
          </div>}
          <div className={`
catalog-toolbar
  component:flex component:min-h-[44px] component:flex-wrap component:items-center component:justify-between component:gap-y-[8px] component:gap-x-[16px]
  component:[line-height:24px] component:[&_>_p]:[font-weight:600] component:max-479:[gap:12px] override:[.catalog-page-popover_&]:mt-[18px]
  override:[.catalog-page-popover_&]:min-h-[30px]
`}><p role="status" aria-live="polite" aria-atomic="true">
            {loading ? 'Đang tải sản phẩm…' : data ? <><strong>{data.totalCount}</strong> sản phẩm{category && ` trong danh mục ${category.name}`}</> : 'Chưa tải được sản phẩm'}
          </p>
          </div>

          {error && <div className={`
catalog-empty
  component:mt-[20px] component:text-center component:[padding:48px_24px_48px_24px] component:[border-radius:12px] component:[border:1px_solid_var(--color-line)]
  component:[background:var(--color-surface)] component:[&_h3]:text-[length:21px] component:[&_h3]:[line-height:30px] component:[&_h3]:[font-weight:600]
  component:[&_p]:mt-[10px] component:[&_p]:[line-height:24px] component:[&_p]:text-[color:var(--color-muted)] component:max-767:[padding:32px_20px_32px_20px]
`} role="alert"><h3>Chưa thể hiển thị sản phẩm</h3><p>{error}</p>
            {!queryError && <button className={`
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
`} type="button" onClick={() => setSearchRetry((value) => value + 1)}>Thử lại</button>}
            <Link className={`
view-all catalog-clear
  component:flex component:min-h-[34px] component:items-center component:text-[length:12px] component:text-[color:var(--color-ink)] component:[font-weight:600]
  component:whitespace-nowrap component:justify-center component:[border-radius:6px] component:[border:1px_solid_#c9c9c9] component:[gap:8px] component:[background:white]
  component:[&:hover]:text-[color:var(--color-brand)] component:[&:hover]:underline-offset-[4px] component:[&:hover]:[text-decoration-line:underline]
  component:[&:hover]:[text-decoration-style:solid] component:[&:hover]:[text-decoration-color:currentColor] component:[&:hover]:[text-decoration-thickness:auto]
  component:[.catalog-empty_&]:w-fit component:[.catalog-empty_&]:[padding:6px_18px_6px_18px] component:[.catalog-empty_&]:[margin:14px_auto_0_auto]
  component:max-767:[.section-heading_&]:min-h-[26px] component:max-767:[.section-heading_&]:text-[length:11px] component:max-767:[.section-heading_&]:[gap:4px]
  component:[.home-page-after-hero_&]:text-[color:#565650] component:[.home-page-after-hero_&:hover]:text-[color:#202020]
  override:[.cart-view_.cart-error_&]:text-[color:var(--cart-brand)] override:[.co-page_.co-summary-heading_&]:min-h-[32px]
  override:[.co-page_.co-summary-heading_&]:text-[length:12px] override:[.co-page_.co-summary-heading_&]:text-[color:var(--co-brand)]
  override:[.co-page_.co-summary-heading_&]:[line-height:20px]
`} to={paths.products}>Xóa bộ lọc</Link>
          </div>}

          {data && (data.items.length ? <>
            <ul className={`
product-grid catalog-grid
  component:mt-[20px] component:grid component:grid-cols-[repeat(3,_minmax(0,_1fr))] component:[gap:20px] component:[&_>_li]:min-w-0
  component:max-1023:grid-cols-[repeat(2,_minmax(0,_1fr))] component:max-767:mt-[16px] component:max-767:[gap:14px] component:max-479:grid-cols-[minmax(0,_1fr)]
  override:[.catalog-page-popover_&]:mt-[14px] override:[.catalog-page-popover_&]:grid-cols-[repeat(4,_minmax(0,_1fr))]
  override:max-1023:[.catalog-page-popover_&]:grid-cols-[repeat(3,_minmax(0,_1fr))] override:max-767:[.catalog-page-popover_&]:grid-cols-[repeat(2,_minmax(0,_1fr))]
  override:max-767:[.catalog-page-popover_&]:[gap:12px] override:max-335:[.catalog-page-popover_&]:grid-cols-[minmax(0,_1fr)]
`}>
              {data.items.map((product) => <li key={product.id}><ProductCard product={product} /></li>)}
            </ul>
          </> : <div className={`
catalog-empty
  component:mt-[20px] component:text-center component:[padding:48px_24px_48px_24px] component:[border-radius:12px] component:[border:1px_solid_var(--color-line)]
  component:[background:var(--color-surface)] component:[&_h3]:text-[length:21px] component:[&_h3]:[line-height:30px] component:[&_h3]:[font-weight:600]
  component:[&_p]:mt-[10px] component:[&_p]:[line-height:24px] component:[&_p]:text-[color:var(--color-muted)] component:max-767:[padding:32px_20px_32px_20px]
`}>
            <h3>{page > pageCount ? 'Trang này không có sản phẩm' : 'Không tìm thấy sản phẩm phù hợp'}</h3>
            <p>{page > pageCount ? 'Số trang vượt quá kết quả hiện có.' : 'Hãy thử từ khóa khác hoặc điều chỉnh bộ lọc.'}</p>
            {page > pageCount ? <Link className={`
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
`} to={pageTo(1)}>Về trang đầu</Link> : <Link className={`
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
`} to={paths.products}>Xem tất cả sản phẩm</Link>}
          </div>)}

          {data && page <= pageCount && data.totalCount > 0 && <div className={`
catalog-results-footer
  component:flex component:flex-wrap component:items-center component:mt-[24px] component:justify-between component:[gap:16px] component:max-767:justify-center
  component:max-767:[gap:12px]
`}>
            <p className="catalog-range component:text-[length:12px] component:text-[color:var(--color-muted)] component:[line-height:24px]">Hiển thị {(page - 1) * productPageSize + 1}–{(page - 1) * productPageSize + data.items.length} trong {data.totalCount} sản phẩm</p>
            <nav className={`
catalog-pagination
  component:flex component:flex-wrap component:items-center component:justify-end component:[gap:6px] component:[&_a]:inline-flex component:[&_a]:min-h-[36px]
  component:[&_a]:min-w-[36px] component:[&_a]:items-center component:[&_a]:justify-center component:[&_a]:text-[length:12px] component:[&_a]:[padding:6px]
  component:[&_a]:[border-radius:6px] component:[&_a]:[border:1px_solid_#c9c9c9] component:[&_>_span[aria-disabled]]:inline-flex
  component:[&_>_span[aria-disabled]]:min-h-[36px] component:[&_>_span[aria-disabled]]:min-w-[36px] component:[&_>_span[aria-disabled]]:items-center
  component:[&_>_span[aria-disabled]]:justify-center component:[&_>_span[aria-disabled]]:text-[length:12px] component:[&_>_span[aria-disabled]]:text-[color:#707070]
  component:[&_>_span[aria-disabled]]:opacity-[.6] component:[&_>_span[aria-disabled]]:[padding:6px] component:[&_>_span[aria-disabled]]:[border-radius:6px]
  component:[&_>_span[aria-disabled]]:[border:1px_solid_#c9c9c9] component:[&_a:hover]:[border-color:#333] component:[&_a[aria-current=page]]:text-[color:white]
  component:[&_a[aria-current=page]]:[border-color:#242424] component:[&_a[aria-current=page]]:[background:#242424] component:[&_>_p]:mt-[2px] component:[&_>_p]:w-full
  component:[&_>_p]:text-right component:[&_>_p]:text-[length:11px] component:[&_>_p]:text-[color:var(--color-muted)] component:max-767:justify-center
  component:max-767:[&_>_p]:text-center component:max-767:[&_a]:min-h-[40px] component:max-767:[&_a]:min-w-[40px] component:max-767:[&_>_span[aria-disabled]]:min-h-[40px]
  component:max-767:[&_>_span[aria-disabled]]:min-w-[40px]
`} aria-label="Phân trang sản phẩm">
            {page > 1 ? <Link to={pageTo(page - 1)} rel="prev">Trước</Link> : <span aria-disabled="true">Trước</span>}
            {pages.map((number, index) => <span className="catalog-page-number component:inline-flex component:items-center component:[gap:6px]" key={number}>
              {index > 0 && number - pages[index - 1] > 1 && <span className="catalog-page-gap component:text-[color:var(--color-muted)]" aria-hidden="true">…</span>}
              <Link to={pageTo(number)} aria-label={`Trang ${number}`} aria-current={page === number ? 'page' : undefined}>{number}</Link>
            </span>)}
            {page < pageCount ? <Link to={pageTo(page + 1)} rel="next">Sau</Link> : <span aria-disabled="true">Sau</span>}
            <p>Trang {page} / {pageCount}</p>
          </nav></div>}
        </section>
      </div>
    </div>
  );
}
