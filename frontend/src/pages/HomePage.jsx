import { Link, useSearchParams } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import ProductSection from '../components/products/ProductSection.jsx';
import { categoryPath, paths } from '../config/storefront.js';
import { bestSellingProducts, discountedProducts } from '../data/homeProducts.js';
import { homeCatalogCategories, homeCatalogProducts, homeCategoryPath } from '../data/homeCatalog.js';
import HomeCategoryView from './HomeCategoryView.jsx';
import HomeHero from '../components/HomeHero.jsx';

const featuredCategories = [
  { label: 'Điện thoại', icon: 'dien-thoai', to: homeCategoryPath('dien-thoai') },
  { label: 'Laptop', icon: 'laptop', to: homeCategoryPath('laptop') },
  { label: 'PC', icon: 'desktop', to: homeCategoryPath('pc') },
  { label: 'Phụ kiện', icon: 'phu-kien', to: homeCategoryPath('phu-kien') },
  { label: 'Âm thanh', icon: 'tai-nghe', to: homeCategoryPath('tai-nghe') },
  { label: 'Khác', icon: 'o-cung', to: homeCategoryPath('khac') },
];
const brands = ['APPLE', 'SAMSUNG', 'ASUS', 'LENOVO', 'SONY', 'LOGITECH'];
const commitments = [
  { icon: 'shield', title: 'Sản phẩm chính hãng', description: 'Nguồn gốc rõ ràng' },
  { icon: 'warranty', title: 'Chính sách bảo hành', description: 'Thông tin minh bạch' },
  { icon: 'truck', title: 'Giao hàng toàn quốc', description: 'Đơn hàng được theo dõi' },
  { icon: 'support', title: 'Hỗ trợ khách hàng', description: 'Tư vấn và giải đáp' },
];

export default function HomePage() {
  const [params] = useSearchParams();
  const categorySlug = params.get('danhMuc');
  if (categorySlug !== null) return <HomeCategoryView slug={categorySlug} />;

  return (
    <>
      <HomeHero />
      <div className="store-container home-page home-page-after-hero">
      <ProductSection id="giam-gia" title="GIẢM GIÁ NỔI BẬT" description="Ưu đãi chọn lọc dành cho bạn" products={discountedProducts} viewAllTo={paths.products} actionLabel="Mua ngay" />

      <section className="featured-categories" aria-labelledby="categories-title">
        <h2 id="categories-title" className="section-title">DANH MỤC SẢN PHẨM</h2>
        <ul className="featured-category-grid">
          {featuredCategories.map((category) => (
            <li key={category.label}><Link className="category-card" to={category.to}>
              <span className="category-symbol"><StoreIcon name={category.icon} size={50} /></span><span>{category.label}</span>
            </Link></li>
          ))}
        </ul>
      </section>

      <ProductSection id="ban-chay" title="SẢN PHẨM BÁN CHẠY" products={bestSellingProducts} viewAllTo={paths.products} actionLabel="Mua ngay" />
      {homeCatalogCategories.filter((category) => ['laptop', 'dien-thoai'].includes(category.slug)).map((category) => (
        <ProductSection
          key={category.slug}
          id={`danh-muc-${category.slug}`}
          title={category.label.toLocaleUpperCase('vi-VN')}
          products={homeCatalogProducts.filter((product) => product.categorySlug === category.slug)}
          limitToTwoRows
          viewAllTo={homeCategoryPath(category.slug)}
          actionLabel="Mua ngay"
        />
      ))}

      <section className="hero-section home-advertisements" aria-labelledby="advertisements-title">
        <div className="hero-banner">
          <div className="hero-copy">
            <p className="campaign-label">CÔNG NGHỆ MỚI</p>
            <h2 id="advertisements-title">Khám phá thế giới<br />công nghệ cùng bạn</h2>
            <p className="hero-description">Điện thoại, laptop, PC và phụ kiện<br />cho học tập, làm việc và giải trí.</p>
            <Link className="primary-button" to={paths.products}>Khám phá ngay <StoreIcon name="arrow" size={16} /></Link>
          </div>
          <StoreIcon name="laptop" size={76} className="hero-illustration" />
        </div>
        <div className="hero-promotions">
          <Link className="promo-banner" to={paths.products}>
            <div><span className="campaign-label">ƯU ĐÃI HOT</span><h2>Giảm giá đến 30%</h2><p>Phụ kiện chính hãng • Ưu đãi mỗi ngày</p></div>
            <StoreIcon name="phu-kien" size={56} />
          </Link>
          <Link className="promo-banner" to={categoryPath('tai-nghe')}>
            <div><span className="campaign-label">LỰA CHỌN NỔI BẬT</span><h2>Âm thanh theo phong cách bạn</h2><p>Tai nghe • Loa • Thiết bị giải trí</p></div>
            <StoreIcon name="tai-nghe" size={60} />
          </Link>
        </div>
      </section>

      <ProductSection
        id="san-pham-khac"
        title="SẢN PHẨM KHÁC"
        limitToTwoRows
        products={homeCatalogProducts.filter((product) => !['laptop', 'dien-thoai'].includes(product.categorySlug))}
        viewAllTo={homeCategoryPath('san-pham-khac')}
        actionLabel="Mua ngay"
      />

      <section className="featured-brands home-section" aria-labelledby="brands-title">
        <h2 id="brands-title" className="section-title section-title-marked">THƯƠNG HIỆU NỔI BẬT</h2>
        <ul className="brand-grid">{brands.map((brand) => <li key={brand}><span>{brand}</span></li>)}</ul>
      </section>
      <section className="store-commitments home-section" aria-labelledby="commitments-title">
        <h2 id="commitments-title" className="section-title section-title-marked">CAM KẾT TỪ TECHSTORE</h2>
        <ul className="commitment-grid">{commitments.map((item) => <li key={item.icon}><StoreIcon name={item.icon} size={40} /><h3>{item.title}</h3><p>{item.description}</p></li>)}</ul>
      </section>
      </div>
    </>
  );
}
