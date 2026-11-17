import { Link, useSearchParams } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import ProductSection from '../components/products/ProductSection.jsx';
import { categoryPath, paths } from '../config/storefront.js';
import { homeCategoryIcon, homeCategoryPath, homeCategoryRole, isMainHomeCategory } from '../data/homeCatalog.js';
import { useHomeCatalog } from '../services/useHomeCatalog.js';
import HomeCatalogStatus from '../components/products/HomeCatalogStatus.jsx';
import HomeCategoryView from './HomeCategoryView.jsx';
import HomeHero from '../components/HomeHero.jsx';
import './home.css';
import laptopCategoryImage from '../assets/category/latop.png';
import phoneCategoryImage from '../assets/category/dienthoai.png';
import headphonesCategoryImage from '../assets/category/tainghe.png';
import accessoriesCategoryImage from '../assets/category/phu_kien.jpg';
import storageCategoryImage from '../assets/category/luu_tru.jpg';

const categoryImages = {
  laptop: laptopCategoryImage,
  'dien-thoai': phoneCategoryImage,
  'tai-nghe': headphonesCategoryImage,
  'phu-kien': accessoriesCategoryImage,
  'luu-tru': storageCategoryImage,
  'o-cung': storageCategoryImage,
};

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
  const catalog = useHomeCatalog({ includeNewest: categorySlug === null });
  const { categories, newestProducts } = catalog;
  if (categorySlug !== null) return <HomeCategoryView slug={categorySlug} catalog={catalog} />;

  const mainCategories = categories.filter(isMainHomeCategory)
    .sort((a, b) => ['laptop', 'dien-thoai'].indexOf(homeCategoryRole(a)) - ['laptop', 'dien-thoai'].indexOf(homeCategoryRole(b)));
  const otherCategories = categories.filter((category) => !isMainHomeCategory(category));
  const products = categories.flatMap((category) => category.products);
  const discountedProducts = products.filter((product) => product.originalPrice > product.price);
  const bestSellingProducts = products.filter((product) => product.sold > 0).sort((a, b) => b.sold - a.sold);

  return (
    <>
      <HomeHero />
      <div className="store-container home-page home-page-after-hero">
      <HomeCatalogStatus {...catalog} empty={categories.length === 0} />
      {discountedProducts.length > 0 && <ProductSection id="giam-gia" title="GIẢM GIÁ NỔI BẬT" description="Ưu đãi chọn lọc dành cho bạn" products={discountedProducts} viewAllTo={paths.products} actionLabel="Mua ngay" maxRows={1} />}

      {categories.length > 0 && <section className="featured-categories" aria-label="Danh mục sản phẩm">
        <ul className="featured-category-grid">
          {categories.map((category) => (
            <li key={category.id}><Link className="category-card" to={homeCategoryPath(category.slug)}>
              <span className="category-symbol">
                {categoryImages[homeCategoryRole(category)] ? (
                  <img className={`category-image${homeCategoryRole(category) === 'laptop' ? ' category-image-laptop' : ''}`} src={categoryImages[homeCategoryRole(category)]} alt="" loading="lazy" decoding="async" />
                ) : <StoreIcon name={homeCategoryIcon(category)} size={50} />}
              </span><span>{category.name}</span>
            </Link></li>
          ))}
        </ul>
      </section>}

      {bestSellingProducts.length > 0 && <ProductSection id="ban-chay" title="SẢN PHẨM BÁN CHẠY" products={bestSellingProducts} viewAllTo={paths.products} actionLabel="Mua ngay" maxRows={1} />}
      {newestProducts.length > 0 && <ProductSection
        id="san-pham-moi-nhat"
        title="SẢN PHẨM MỚI NHẤT"
        products={newestProducts}
        viewAllTo={`${paths.products}?sort=newest`}
        actionLabel="Mua ngay"
        maxRows={1}
      />}
      {mainCategories.map((category) => (
        <ProductSection
          key={category.id}
          id={`danh-muc-${category.slug}`}
          title={category.name.toLocaleUpperCase('vi-VN')}
          products={category.products}
          maxRows={1}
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

      {otherCategories.length > 0 && <ProductSection
        id="san-pham-khac"
        title="SẢN PHẨM KHÁC"
        maxRows={2}
        products={otherCategories.flatMap((category) => category.products)}
        viewAllTo={homeCategoryPath('san-pham-khac')}
        actionLabel="Mua ngay"
      />}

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
