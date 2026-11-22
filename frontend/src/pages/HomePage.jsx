import { Fragment } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import ProductSection from '../components/products/ProductSection.jsx';
import { paths } from '../config/storefront.js';
import { catalogPathForHomeCategory, homeCategoryIcon, homeCategoryRole, isMainHomeCategory } from '../data/homeCatalog.js';
import { useHomeCatalog } from '../services/useHomeCatalog.js';
import { heroProducts } from '../services/productPresentation.js';
import HomeCatalogStatus from '../components/products/HomeCatalogStatus.jsx';
import HomeCategoryView from './HomeCategoryView.jsx';
import HomeHero from '../components/HomeHero.jsx';
import AdvertisementBanners from '../components/AdvertisementBanners.jsx';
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
  const { categories, newestProducts, discountedProducts, bestSellingProducts, maximumDiscountPercent } = catalog;
  if (categorySlug !== null) return <HomeCategoryView slug={categorySlug} catalog={catalog} />;

  const mainCategories = categories.filter(isMainHomeCategory)
    .sort((a, b) => ['laptop', 'dien-thoai'].indexOf(homeCategoryRole(a)) - ['laptop', 'dien-thoai'].indexOf(homeCategoryRole(b)));
  const otherCategories = categories.filter((category) => !isMainHomeCategory(category));
  const featuredCategories = categories.filter((category) => !/^(chuot|ban-phim|sac)(-|$)/.test(homeCategoryRole(category)));
  const featuredBrands = (
    <section className="featured-brands home-section" aria-labelledby="brands-title">
      <h2 id="brands-title" className="section-title section-title-marked">THƯƠNG HIỆU NỔI BẬT</h2>
      <BrandMarquee />
    </section>
  );

  return (
    <>
      <HomeHero products={heroProducts(discountedProducts, newestProducts)} maximumDiscountPercent={maximumDiscountPercent} />
      <div className="store-container home-page home-page-after-hero">
      <HomeCatalogStatus {...catalog} empty={newestProducts.length === 0} />
      {discountedProducts.length > 0 && <ProductSection id="giam-gia" title="FLASH SALE" description="Ưu đãi chọn lọc dành cho bạn" products={discountedProducts} viewAllTo={`${paths.products}?sort=discount-desc`} actionLabel="Mua ngay" maxRows={1} />}

      {featuredCategories.length > 0 && <section className="featured-categories" aria-label="Danh mục sản phẩm">
        <ul className="featured-category-grid">
          {featuredCategories.map((category) => (
            <li key={category.id}><Link className="category-card" to={catalogPathForHomeCategory(category)}>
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
      <AdvertisementBanners />

      {mainCategories.map((category) => (
        <ProductSection
          key={category.id}
          id={`danh-muc-${category.slug}`}
          title={category.name.toLocaleUpperCase('vi-VN')}
          products={category.products}
          maxRows={1}
          viewAllTo={catalogPathForHomeCategory(category)}
          actionLabel="Mua ngay"
        />
      ))}

      {!otherCategories.some((category) => homeCategoryRole(category) === 'tai-nghe') && featuredBrands}
      {otherCategories.map((category) => (
        <Fragment key={category.id}>
        {homeCategoryRole(category) === 'tai-nghe' && featuredBrands}
        <ProductSection
          id={`danh-muc-${category.slug}`}
          title={category.name.toLocaleUpperCase('vi-VN')}
          products={category.products}
          maxRows={1}
          viewAllTo={catalogPathForHomeCategory(category)}
          actionLabel="Mua ngay"
        />
        </Fragment>
      ))}

      <StoreCommitments />
      </div>
    </>
  );
}
