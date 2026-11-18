import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard.jsx';
import ProductFilter from '../components/products/ProductFilter.jsx';
import StoreIcon from '../components/StoreIcon.jsx';
import { paths } from '../config/storefront.js';
import { ProductService } from '../services/ProductService.js';
import { catalogSearchParams, productPageSize, productSortOptions, readCatalogQuery, validateCatalogQuery } from '../services/catalogQuery.js';
import './product-catalog.css';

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
    <div className="store-container catalog-page catalog-page-popover">
      <nav className="breadcrumb" aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Sản phẩm</span></nav>
      <header className="catalog-heading">
        <h1>{title}</h1>
        {keyword && <p className="catalog-query">Từ khóa: <strong>{keyword}</strong></p>}
      </header>

      <div className="catalog-layout">
        <section className="catalog-results" aria-labelledby="catalog-results-title" aria-busy={loading}>
          <h2 id="catalog-results-title" className="sr-only">Danh sách sản phẩm</h2>
          <div className="catalog-filter-bar">
            <ProductFilter value={{ brands, minPrice, maxPrice }} brands={brandState.items}
              brandsLoading={brandState.status === 'loading'} brandsError={brandState.error}
              onRetryBrands={() => setBrandRetry((value) => value + 1)}
              onApply={(filters) => setParams(catalogSearchParams(resolvedQuery, { ...filters, page: 1 }))} />
            <label className="catalog-category-select"><span className="sr-only">Danh mục sản phẩm</span>
              <select id="catalog-category" value={categoryId} disabled={categoryState.status !== 'success'}
                onChange={(event) => setParams(catalogSearchParams(resolvedQuery, { categoryId: event.target.value, categorySlug: '', page: 1 }))}>
                <option value="">Tất cả danh mục</option>
                {categoryId && !categoryState.items.some((item) => item.id === categoryId) && <option value={categoryId}>Danh mục #{categoryId}</option>}
                {categoryState.items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className="catalog-sort"><span className="sr-only">Sắp xếp sản phẩm</span>
              <select id="catalog-sort" name="sort" value={sort}
                onChange={(event) => setParams(catalogSearchParams(resolvedQuery, { sort: event.target.value, page: 1 }))}>
                {productSortOptions.map(({ value, label }) => <option key={value} value={value}>Sắp xếp: {label}</option>)}
              </select>
            </label>
          </div>
          {categoryState.status === 'error' && <div className="catalog-filter-error my-3" role="alert"><p>{categoryState.error}</p><button type="button" className="view-all" onClick={() => setCategoryRetry((value) => value + 1)}>Thử tải lại danh mục</button></div>}
          {!queryError && (brands.length > 0 || minPrice !== '' || maxPrice !== '') && <div className="catalog-active-filters" aria-label="Bộ lọc đang áp dụng">
            {brands.map((brand) => <button key={brand} type="button" onClick={() => setParams(catalogSearchParams(resolvedQuery, { brands: brands.filter((item) => item !== brand), page: 1 }))} aria-label={`Bỏ lọc ${brand}`}>
              {brand}<StoreIcon name="close" size={13} />
            </button>)}
            {(minPrice !== '' || maxPrice !== '') && <button type="button" onClick={() => setParams(catalogSearchParams(resolvedQuery, { minPrice: '', maxPrice: '', page: 1 }))} aria-label="Bỏ lọc khoảng giá">
              {minPrice !== '' ? `${Number(minPrice).toLocaleString('vi-VN')} ₫` : '0 ₫'} – {maxPrice !== '' ? `${Number(maxPrice).toLocaleString('vi-VN')} ₫` : 'Không giới hạn'}<StoreIcon name="close" size={13} />
            </button>}
            <button className="catalog-reset-filters" type="button" onClick={() => setParams(catalogSearchParams(resolvedQuery, { brands: [], minPrice: '', maxPrice: '', page: 1 }))}>Xóa bộ lọc</button>
          </div>}
          <div className="catalog-toolbar"><p role="status" aria-live="polite" aria-atomic="true">
            {loading ? 'Đang tải sản phẩm…' : data ? <><strong>{data.totalCount}</strong> sản phẩm{category && ` trong danh mục ${category.name}`}</> : 'Chưa tải được sản phẩm'}
          </p>
          </div>

          {error && <div className="catalog-empty" role="alert"><h3>Chưa thể hiển thị sản phẩm</h3><p>{error}</p>
            {!queryError && <button className="primary-button" type="button" onClick={() => setSearchRetry((value) => value + 1)}>Thử lại</button>}
            <Link className="view-all catalog-clear" to={paths.products}>Xóa bộ lọc</Link>
          </div>}

          {data && (data.items.length ? <>
            <ul className="product-grid catalog-grid">
              {data.items.map((product) => <li key={product.id}><ProductCard product={product} /></li>)}
            </ul>
          </> : <div className="catalog-empty">
            <h3>{page > pageCount ? 'Trang này không có sản phẩm' : 'Không tìm thấy sản phẩm phù hợp'}</h3>
            <p>{page > pageCount ? 'Số trang vượt quá kết quả hiện có.' : 'Hãy thử từ khóa khác hoặc điều chỉnh bộ lọc.'}</p>
            {page > pageCount ? <Link className="primary-button" to={pageTo(1)}>Về trang đầu</Link> : <Link className="primary-button" to={paths.products}>Xem tất cả sản phẩm</Link>}
          </div>)}

          {data && page <= pageCount && data.totalCount > 0 && <div className="catalog-results-footer">
            <p className="catalog-range">Hiển thị {(page - 1) * productPageSize + 1}–{(page - 1) * productPageSize + data.items.length} trong {data.totalCount} sản phẩm</p>
            <nav className="catalog-pagination" aria-label="Phân trang sản phẩm">
            {page > 1 ? <Link to={pageTo(page - 1)} rel="prev">Trước</Link> : <span aria-disabled="true">Trước</span>}
            {pages.map((number, index) => <span className="catalog-page-number" key={number}>
              {index > 0 && number - pages[index - 1] > 1 && <span className="catalog-page-gap" aria-hidden="true">…</span>}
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
