import { Link } from 'react-router-dom';
import ImagePlaceholder from '../components/ImagePlaceholder.jsx';
import { categories, categoryPath, paths } from '../config/storefront.js';

// Chỉ là nội dung mẫu để minh họa cách ghép trang vào StoreLayout.
const sampleProducts = [
  { slug: 'laptop-lenovo', name: 'Laptop Lenovo', price: 15990000 },
  { slug: 'tai-nghe-sony', name: 'Tai nghe Sony', price: 5490000 },
  { slug: 'ssd-samsung-1tb', name: 'SSD Samsung 1TB', price: 2090000 },
  { slug: 'chuot-logitech', name: 'Chuột Logitech', price: 1690000 },
];
const priceFormatter = new Intl.NumberFormat('vi-VN');

export default function LayoutSamplePage() {
  return (
    <div className="store-container sample-page">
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

      <section className="sample-products" aria-labelledby="products-title">
        <div className="section-heading flex items-center justify-between">
          <h2 id="products-title" className="section-title">SẢN PHẨM BÁN CHẠY</h2>
          <Link className="view-all" to={paths.products}>Xem tất cả <span aria-hidden="true">→</span></Link>
        </div>
        <ul className="product-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {sampleProducts.map((product) => (
            <li key={product.slug}>
              <Link className="sample-product-card" to={`${paths.products}/${product.slug}`}>
                <ImagePlaceholder className="product-placeholder" label="ẢNH SẢN PHẨM" />
                <div className="product-copy">
                  <h3>{product.name}</h3>
                  <p className="product-price">{priceFormatter.format(product.price)} ₫</p>
                  <p className="product-rating"><span aria-hidden="true">★</span> 4.8 <span className="rating-separator">·</span> Đã bán 120+</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
