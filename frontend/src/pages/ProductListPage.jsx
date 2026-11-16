import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard.jsx';
import { paths } from '../config/storefront.js';
import { ProductService } from '../services/ProductService.js';
import { catalogSearchParams, productPageSize, productSortOptions, readCatalogQuery, validatePriceRange } from '../services/catalogQuery.js';

function CatalogFilters({ query, categories, categoryStatus, categoryError, retryCategories, onApply }) {
  const [priceError, setPriceError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(query.categoryId);

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = {
      keyword: String(form.get('keyword')).trim(),
      categoryId: String(form.get('categoryId') ?? query.categoryId),
      categorySlug: '',
      minPrice: String(form.get('minPrice')).trim(),
      maxPrice: String(form.get('maxPrice')).trim(),
      sort: String(form.get('sort')),
      page: 1,
    };
    const error = validatePriceRange(values.minPrice, values.maxPrice);
    setPriceError(error);
    if (error) {
      event.currentTarget.elements.minPrice.focus();
      return;
    }
    onApply(values);
  }

  return (
    <form className="catalog-filters" onSubmit={handleSubmit}>
      <h2 id="catalog-filters-title">BỘ LỌC SẢN PHẨM</h2>
      <label htmlFor="catalog-keyword">Từ khóa</label>
      <input id="catalog-keyword" name="keyword" type="search" defaultValue={query.keyword} maxLength={120} placeholder="Tên sản phẩm…" />

      <label htmlFor="catalog-category">Danh mục</label>
      <select id="catalog-category" name="categoryId" value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} disabled={categoryStatus !== 'success'}>
        <option value="">Tất cả danh mục</option>
        {query.categoryId && !categories.some((item) => item.id === query.categoryId) && (
          <option value={query.categoryId}>Danh mục #{query.categoryId}</option>
        )}
        {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      {categoryStatus === 'loading' && <p className="catalog-filter-note" role="status">Đang tải danh mục…</p>}
      {categoryStatus === 'error' && <div className="catalog-filter-error" role="alert"><p>{categoryError}</p><button type="button" className="view-all" onClick={retryCategories}>Thử tải lại danh mục</button></div>}

      <fieldset className="catalog-price-fields">
        <legend>Khoảng giá (₫)</legend>
        <label htmlFor="catalog-min-price">Từ</label>
        <input id="catalog-min-price" name="minPrice" type="number" min="0" step="1" inputMode="numeric" defaultValue={query.minPrice} placeholder="0" aria-invalid={Boolean(priceError)} aria-describedby={priceError ? 'catalog-price-error' : undefined} />
        <label htmlFor="catalog-max-price">Đến</label>
        <input id="catalog-max-price" name="maxPrice" type="number" min="0" step="1" inputMode="numeric" defaultValue={query.maxPrice} placeholder="Không giới hạn" aria-invalid={Boolean(priceError)} aria-describedby={priceError ? 'catalog-price-error' : undefined} />
        {priceError && <p id="catalog-price-error" className="catalog-filter-error" role="alert">{priceError}</p>}
      </fieldset>

      <label htmlFor="catalog-sort">Sắp xếp</label>
      <select id="catalog-sort" name="sort" defaultValue={query.sort}>
        {productSortOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
      <button className="primary-button" type="submit">Áp dụng bộ lọc</button>
      <Link className="view-all catalog-clear" to={paths.products}>Xóa bộ lọc</Link>
    </form>
  );
}

export default function ProductListPage() {
  const [params, setParams] = useSearchParams();
  const query = readCatalogQuery(params);
  const [categoryState, setCategoryState] = useState({ status: 'loading', items: [] });
  const [categoryRetry, setCategoryRetry] = useState(0);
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
  const queryError = validatePriceRange(query.minPrice, query.maxPrice) || categoryError;
  const { keyword, categoryId, minPrice, maxPrice, sort, page } = resolvedQuery;
  const requestKey = JSON.stringify([keyword, categoryId, minPrice, maxPrice, sort, page, waitingForCategory, queryError]);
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
    if (queryError || waitingForCategory) return;
    const controller = new AbortController();
    setResult({ key: requestKey, status: 'loading' });
    ProductService.search(keyword, categoryId, minPrice, maxPrice, sort, page, { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setResult({ key: requestKey, status: 'success', data });
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ key: requestKey, status: 'error', error: error.message });
    });
    return () => controller.abort();
  }, [requestKey, keyword, categoryId, minPrice, maxPrice, sort, page, queryError, waitingForCategory, searchRetry]);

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
    <div className="store-container catalog-page">
      <nav className="breadcrumb" aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Sản phẩm</span></nav>
      <header className="catalog-heading">
        <h1>{title.toLocaleUpperCase('vi-VN')}</h1>
        <p>Khám phá thiết bị công nghệ phù hợp</p>
        {keyword && <p className="catalog-query">Từ khóa: <strong>{keyword}</strong></p>}
      </header>

      <div className="catalog-layout">
        <aside className="catalog-sidebar" aria-labelledby="catalog-filters-title">
          <CatalogFilters key={JSON.stringify([params.toString(), categoryId])} query={resolvedQuery} categories={categoryState.items}
            categoryStatus={categoryState.status} categoryError={categoryState.error}
            retryCategories={() => setCategoryRetry((value) => value + 1)}
            onApply={(values) => setParams(catalogSearchParams(values))} />
        </aside>

        <section className="catalog-results" aria-labelledby="catalog-results-title" aria-busy={loading}>
          <h2 id="catalog-results-title" className="sr-only">Danh sách sản phẩm</h2>
          <div className="catalog-toolbar"><p role="status" aria-live="polite" aria-atomic="true">
            {loading ? 'Đang tải sản phẩm…' : data ? <><strong>{data.totalCount}</strong> sản phẩm{category && ` trong danh mục ${category.name}`}</> : 'Chưa tải được sản phẩm'}
          </p><span>{productPageSize} sản phẩm / trang</span></div>

          {error && <div className="catalog-empty" role="alert"><h3>Chưa thể hiển thị sản phẩm</h3><p>{error}</p>
            {!queryError && <button className="primary-button" type="button" onClick={() => setSearchRetry((value) => value + 1)}>Thử lại</button>}
            <Link className="view-all catalog-clear" to={paths.products}>Xóa bộ lọc</Link>
          </div>}

          {data && (data.items.length ? <>
            <ul className="product-grid catalog-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((product) => <li key={product.id}><ProductCard product={product} /></li>)}
            </ul>
            <p className="catalog-range">Hiển thị {(page - 1) * productPageSize + 1}–{(page - 1) * productPageSize + data.items.length} / {data.totalCount} sản phẩm</p>
          </> : <div className="catalog-empty">
            <h3>{page > pageCount ? 'Trang này không có sản phẩm' : 'Không tìm thấy sản phẩm phù hợp'}</h3>
            <p>{page > pageCount ? 'Số trang vượt quá kết quả hiện có.' : 'Hãy thử từ khóa khác hoặc điều chỉnh bộ lọc.'}</p>
            {page > pageCount ? <Link className="primary-button" to={pageTo(1)}>Về trang đầu</Link> : <Link className="primary-button" to={paths.products}>Xem tất cả sản phẩm</Link>}
          </div>)}

          {data && page <= pageCount && data.totalCount > 0 && <nav className="catalog-pagination" aria-label="Phân trang sản phẩm">
            {page > 1 ? <Link to={pageTo(page - 1)} rel="prev">Trước</Link> : <span aria-disabled="true">Trước</span>}
            {pages.map((number, index) => <span className="catalog-page-number" key={number}>
              {index > 0 && number - pages[index - 1] > 1 && <span className="catalog-page-gap" aria-hidden="true">…</span>}
              <Link to={pageTo(number)} aria-label={`Trang ${number}`} aria-current={page === number ? 'page' : undefined}>{number}</Link>
            </span>)}
            {page < pageCount ? <Link to={pageTo(page + 1)} rel="next">Sau</Link> : <span aria-disabled="true">Sau</span>}
            <p>Trang {page} / {pageCount}</p>
          </nav>}
        </section>
      </div>
    </div>
  );
}
