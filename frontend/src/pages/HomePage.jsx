import { Link } from 'react-router-dom';
import ImagePlaceholder from '../components/ImagePlaceholder.jsx';
import ProductSection from '../components/products/ProductSection.jsx';
import { categories, categoryPath, paths } from '../config/storefront.js';
import { mockProducts } from '../data/mockProducts.js';

// TM-01 ngày 3: dữ liệu giả ở frontend, thay bằng dữ liệu API khi tích hợp.
const newProducts = [...mockProducts]
  .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
  .slice(0, 4);

export default function HomePage() {
  return (
    <div className="store-container home-page">
      <section className="hero-section" aria-labelledby="hero-title">
        <p className="hero-eyebrow">GỢI Ý CÔNG NGHỆ CHO BẠN</p>
        <div className="hero-banner">
          <div className="hero-copy">
            <h1 id="hero-title">NÂNG CẤP GÓC LÀM VIỆC</h1>
            <p className="hero-description">Laptop, tai nghe và phụ kiện mới nhất</p>
            <p className="hero-note">Ưu đãi dành cho sinh viên &amp; người đi làm</p>
            <Link className="primary-button" to={paths.products}>
              Khám phá sản phẩm <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ImagePlaceholder className="campaign-placeholder" label="BANNER CHIẾN DỊCH" />
        </div>
      </section>

      <section className="featured-categories" aria-labelledby="categories-title">
        <h2 id="categories-title" className="section-title">DANH MỤC NỔI BẬT</h2>
        <ul className="featured-category-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link className="category-card" to={categoryPath(category.slug)}>
                <span className="category-symbol" aria-hidden="true">{category.symbol}</span>
                <span>{category.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <ProductSection
        id="san-pham-moi"
        title="SẢN PHẨM MỚI"
        products={newProducts}
        viewAllTo={paths.products}
      />

      {categories.map((category) => (
        <ProductSection
          key={category.slug}
          id={`san-pham-${category.slug}`}
          title={category.label.toLocaleUpperCase('vi-VN')}
          products={mockProducts.filter((product) => product.categorySlug === category.slug)}
          viewAllTo={categoryPath(category.slug)}
        />
      ))}
    </div>
  );
}
