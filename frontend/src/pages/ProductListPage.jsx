import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard.jsx';
import { categories, paths } from '../config/storefront.js';
import { mockProducts } from '../data/mockProducts.js';

/** TM-02 ngày 5: khung danh sách dùng dữ liệu mẫu, chưa gọi API sản phẩm. */
export default function ProductListPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') ?? '').trim();
  const category = categories.find((item) => item.slug === searchParams.get('danhMuc'));
  const title = query ? 'Kết quả tìm kiếm' : category?.label ?? 'Tất cả sản phẩm';
  const products = mockProducts.filter((product) => (
    (!category || product.categorySlug === category.slug)
    && product.name.toLocaleLowerCase('vi-VN').includes(query.toLocaleLowerCase('vi-VN'))
  ));

  // Giữ từ khóa khi chuyển danh mục trong bản xem trước bằng dữ liệu mẫu.
  function categoryTo(slug) {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (slug) params.set('danhMuc', slug);
    const search = params.toString();
    return `${paths.products}${search ? `?${search}` : ''}`;
  }

  return (
    <div className="store-container catalog-page">
      <nav className="breadcrumb" aria-label="Đường dẫn">
        <Link to={paths.home}>Trang chủ</Link>
        <span aria-hidden="true">/</span>
        <Link to={paths.products}>Sản phẩm</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{query ? title : category?.label ?? 'Tất cả'}</span>
      </nav>

      <header className="catalog-heading">
        <h1>{title.toLocaleUpperCase('vi-VN')}</h1>
        <p>Khám phá thiết bị công nghệ phù hợp</p>
        {query && <p className="catalog-query">Từ khóa: <strong>{query}</strong></p>}
      </header>

      <div className="catalog-layout">
        <aside className="catalog-sidebar" aria-labelledby="catalog-categories-title">
          <h2 id="catalog-categories-title">DANH MỤC SẢN PHẨM</h2>
          <nav aria-label="Chọn danh mục">
            <ul className="catalog-categories">
              <li>
                <Link
                  to={categoryTo()}
                  className={!category ? 'is-active' : undefined}
                  aria-current={!category ? 'page' : undefined}
                >
                  Tất cả sản phẩm
                </Link>
              </li>
              {categories.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={categoryTo(item.slug)}
                    className={category?.slug === item.slug ? 'is-active' : undefined}
                    aria-current={category?.slug === item.slug ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <section className="catalog-results" aria-labelledby="catalog-results-title">
          <h2 id="catalog-results-title" className="sr-only">Danh sách sản phẩm</h2>
          <div className="catalog-toolbar">
            <p role="status" aria-live="polite" aria-atomic="true">
              <strong>{products.length}</strong> sản phẩm
              {category && <span> trong danh mục {category.label}</span>}
            </p>
            {(query || category) && (
              <Link className="view-all" to={paths.products}>Xem tất cả sản phẩm</Link>
            )}
          </div>

          {products.length > 0 ? (
            <ul className="product-grid catalog-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="catalog-empty">
              <h3>Không tìm thấy sản phẩm phù hợp</h3>
              <p>Hãy thử từ khóa khác hoặc xem tất cả sản phẩm.</p>
              <Link className="primary-button" to={paths.products}>Xem tất cả sản phẩm</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
