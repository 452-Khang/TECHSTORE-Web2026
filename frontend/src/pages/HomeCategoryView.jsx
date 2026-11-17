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
    <div className="store-container home-page">
      <nav className="breadcrumb" aria-label="Đường dẫn">
        <Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>
      <header className="catalog-heading">
        <h1>{title}</h1>
      </header>
      <nav className="mt-6 flex flex-wrap gap-3" aria-label="Chọn danh mục trên trang chủ">
        <Link className="logout-button" to={homeCategoryPath('tat-ca')} aria-current={showAll ? 'page' : undefined}>Tất cả danh mục</Link>
        {categories.map((category) => (
          <Link className="logout-button" key={category.id} to={homeCategoryPath(category.slug)} aria-current={selected?.slug === category.slug ? 'page' : undefined}>{category.name}</Link>
        ))}
      </nav>

      <HomeCatalogStatus {...catalog} empty={(showAll || showOther) && visibleCategories.length === 0} />
      {visibleCategories.map((category) => (
        <ProductSection key={category.id} id={`danh-muc-${category.slug}`} title={category.name.toLocaleUpperCase('vi-VN')}
          products={category.products}
          description={`${category.totalCount} sản phẩm`}
          viewAllTo={catalogPathForHomeCategory(category)} />
      ))}
      {status === 'success' && !showAll && !showOther && !selected && <section className="catalog-empty" aria-labelledby="home-category-empty-title">
        <h2 id="home-category-empty-title">Không tìm thấy danh mục</h2>
        <p>Chọn một danh mục ở trên hoặc quay về trang chủ.</p>
        <Link className="primary-button" to={paths.home}>Về trang chủ</Link>
      </section>}
    </div>
  );
}
