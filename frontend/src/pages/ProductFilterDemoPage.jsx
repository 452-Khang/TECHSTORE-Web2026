import { Link, useSearchParams } from 'react-router-dom';
import ProductFilter from '../components/products/ProductFilter.jsx';
import { matchesProductFilter } from '../components/products/productFilterModel.js';
import { filterDemoBrands, filterDemoProducts } from '../data/filterDemoProducts.js';
import { catalogSearchParams, readCatalogQuery, validateCatalogQuery } from '../services/catalogQuery.js';

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export default function ProductFilterDemoPage() {
  const [params, setParams] = useSearchParams();
  const value = readCatalogQuery(params);
  const error = validateCatalogQuery(value);
  const products = error ? [] : filterDemoProducts.filter((product) => matchesProductFilter(product, value));
  return (
    <div className="store-container py-7 sm:py-10">
      <nav className="breadcrumb" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Demo bộ lọc</span></nav>
      <header className="mb-7 mt-5">
        <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">Dữ liệu minh họa</span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">Tìm sản phẩm phù hợp với bạn</h1>
        <p className="mt-2 text-sm leading-6 text-neutral-500">Thử chọn thương hiệu và khoảng giá, sau đó bấm “Xem kết quả”.</p>
      </header>
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4">
        <ProductFilter brands={filterDemoBrands} value={value} onApply={(filters) => setParams(catalogSearchParams(filters))} />
        <p className="text-sm text-neutral-600" role="status" aria-live="polite"><strong className="text-neutral-900">{products.length}</strong> sản phẩm</p>
        {(value.brands.length > 0 || value.minPrice || value.maxPrice) && <button className="ml-auto min-h-10 px-2 text-sm text-neutral-500 underline underline-offset-4" onClick={() => setParams({})}>Xóa bộ lọc</button>}
      </div>
      {error && <p className="mb-5 rounded-xl bg-red-50 p-4 text-red-700" role="alert">{error}</p>}
      {products.length ? <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {products.map((product) => <li key={product.id} className="demo-filter-product overflow-hidden rounded-xl border border-neutral-200 bg-white p-3 transition-shadow hover:shadow-md sm:p-4">
          <div className="mb-4 flex aspect-square items-center justify-center rounded-lg bg-neutral-50 p-5"><img src={product.image} alt="" width="180" height="180" className="h-full w-full object-contain" /></div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">{product.brand}</p>
          <h2 className="mt-1 min-h-10 text-sm font-semibold leading-5 text-neutral-800">{product.name}</h2>
          <p className="mt-3 text-base font-bold text-red-600">{currency.format(product.price)}</p>
        </li>)}
      </ul> : !error && <div className="rounded-2xl border border-dashed border-neutral-300 py-16 text-center"><h2 className="text-lg font-semibold">Không có sản phẩm phù hợp</h2><p className="mt-2 text-sm text-neutral-500">Thử thương hiệu khác hoặc mở rộng khoảng giá.</p></div>}
      <p className="mt-7 text-center text-xs leading-5 text-neutral-400">12 sản phẩm minh họa · Không cần kết nối backend · <Link className="underline underline-offset-4" to="/san-pham">Xem danh sách sản phẩm thật</Link></p>
    </div>
  );
}
