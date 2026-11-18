import { Link, useSearchParams } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import ProductSection from '../components/products/ProductSection.jsx';
import { paths } from '../config/storefront.js';
import { homeCategoryIcon, homeCategoryPath, homeCategoryRole, isMainHomeCategory } from '../data/homeCatalog.js';
import { useHomeCatalog } from '../services/useHomeCatalog.js';
import { formatDiscountPercent, heroProducts } from '../services/productPresentation.js';
import HomeCatalogStatus from '../components/products/HomeCatalogStatus.jsx';
import HomeCategoryView from './HomeCategoryView.jsx';
import HomeHero from '../components/HomeHero.jsx';
import BrandMarquee from '../components/BrandMarquee.jsx';
import StoreCommitments from '../components/StoreCommitments.jsx';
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

export default function HomePage() {
  const [params] = useSearchParams();
  const categorySlug = params.get('danhMuc');
  const catalog = useHomeCatalog({ includeNewest: categorySlug === null });
  const { categories, newestProducts, discountedProducts, bestSellingProducts, brands, maximumDiscountPercent } = catalog;
  if (categorySlug !== null) return <HomeCategoryView slug={categorySlug} catalog={catalog} />;

  const mainCategories = categories.filter(isMainHomeCategory)
    .sort((a, b) => ['laptop', 'dien-thoai'].indexOf(homeCategoryRole(a)) - ['laptop', 'dien-thoai'].indexOf(homeCategoryRole(b)));
  const otherCategories = categories.filter((category) => !isMainHomeCategory(category));
  const promotion = formatDiscountPercent(maximumDiscountPercent);
  const featuredCategory = otherCategories[0] ?? mainCategories[0];

  return (
    <>
      <HomeHero products={heroProducts(discountedProducts, newestProducts)} maximumDiscountPercent={maximumDiscountPercent} />
      <div className="store-container home-page home-page-after-hero">
      <HomeCatalogStatus {...catalog} empty={newestProducts.length === 0} />
      {discountedProducts.length > 0 && <ProductSection id="giam-gia" title="GIẢM GIÁ NỔI BẬT" description="Ưu đãi chọn lọc dành cho bạn" products={discountedProducts} viewAllTo={`${paths.products}?sort=discount-desc`} actionLabel="Mua ngay" maxRows={1} />}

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

      {bestSellingProducts.length > 0 && <ProductSection id="ban-chay" title="SẢN PHẨM BÁN CHẠY" products={bestSellingProducts} viewAllTo={`${paths.products}?sort=best-selling`} actionLabel="Mua ngay" maxRows={1} />}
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
            <p className="hero-description">{categories.slice(0, 4).map((category) => category.name).join(', ') || 'Khám phá sản phẩm tại cửa hàng'}<br />cho học tập, làm việc và giải trí.</p>
            <Link className="primary-button" to={paths.products}>Khám phá ngay <StoreIcon name="arrow" size={16} /></Link>
          </div>
          <StoreIcon name="laptop" size={76} className="hero-illustration" />
        </div>
        <div className="hero-promotions">
          <Link className="promo-banner" to={promotion ? `${paths.products}?sort=discount-desc` : paths.products}>
            <div><span className="campaign-label">{promotion ? 'ƯU ĐÃI HIỆN CÓ' : 'KHÁM PHÁ SẢN PHẨM'}</span><h2>{promotion ? `Giảm giá đến ${promotion}` : 'Tìm sản phẩm phù hợp với bạn'}</h2><p>{promotion ? 'Xem các sản phẩm đang được giảm giá' : 'Khám phá danh mục sản phẩm của cửa hàng'}</p></div>
            <StoreIcon name="phu-kien" size={56} />
          </Link>
          <Link className="promo-banner" to={featuredCategory ? homeCategoryPath(featuredCategory.slug) : paths.products}>
            <div><span className="campaign-label">LỰA CHỌN NỔI BẬT</span><h2>{featuredCategory?.name ?? 'Khám phá TECHSTORE'}</h2><p>{featuredCategory ? `${featuredCategory.totalCount} sản phẩm trong danh mục` : 'Sản phẩm sẽ được cửa hàng cập nhật'}</p></div>
            <StoreIcon name={featuredCategory ? homeCategoryIcon(featuredCategory) : 'products'} size={60} />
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

      {brands.length > 0 && <section className="featured-brands home-section" aria-labelledby="brands-title">
        <h2 id="brands-title" className="section-title section-title-marked">THƯƠNG HIỆU NỔI BẬT</h2>
        <BrandMarquee brands={brands} />
      </section>}
      <StoreCommitments />
      </div>
    </>
  );
}
