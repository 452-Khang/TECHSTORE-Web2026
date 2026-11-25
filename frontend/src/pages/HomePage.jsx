import { Fragment } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import ProductSection from '../components/products/ProductSection.jsx';
import { paths } from '../config/storefront.js';
import { catalogPathForHomeCategory, homeCategoryIcon, homeCategoryRole, isMainHomeCategory } from '../data/homeCatalog.js';
import { useHomeCatalog } from '../services/useHomeCatalog.js';
import HomeCatalogStatus from '../components/products/HomeCatalogStatus.jsx';
import HomeCategoryView from './HomeCategoryView.jsx';
import HomeHero from '../components/HomeHero.jsx';
import AdvertisementBanners from '../components/AdvertisementBanners.jsx';
import BrandMarquee from '../components/BrandMarquee.jsx';
import StoreCommitments from '../components/StoreCommitments.jsx';
import '../styles/home-mobile.css';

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
    <section className="featured-brands home-section component:mt-[48px] component:max-767:mt-[32px]" aria-labelledby="brands-title">
      <h2 id="brands-title" className={`
section-title section-title-marked
  component:text-[length:22px] component:[line-height:30px] component:[font-weight:700] component:[--tw-tracking:-.4px] component:tracking-[-.4px] component:flex
  component:items-center component:[gap:10px] component:[&::before]:h-[23px] component:[&::before]:w-[4px] component:[&::before]:shrink-[0]
  component:[&::before]:[content:''] component:[&::before]:[border-radius:1px] component:[&::before]:[background:#7d7d7d] component:max-767:text-[length:18px]
  component:max-767:[line-height:26px] component:max-767:[gap:8px] component:max-767:[&::before]:h-[19px] component:max-767:[&::before]:w-[3px]
  component:[.home-page-after-hero_&]:text-[length:21px] component:[.home-page-after-hero_&]:[--tw-tracking:-.45px] component:[.home-page-after-hero_&]:tracking-[-.45px]
  component:[.home-page-after-hero_&]:text-[color:#242424] component:[.home-page-after-hero_&::before]:hidden component:max-767:[.home-page-after-hero_&]:text-[length:18px]
`}>THƯƠNG HIỆU NỔI BẬT</h2>
      <BrandMarquee />
    </section>
  );

  return (
    <>
      <HomeHero maximumDiscountPercent={maximumDiscountPercent} />
      <div className={`
store-container home-page home-page-after-hero
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:pt-[28px] component:pb-[160px]
  component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)] component:max-767:pt-[20px] component:max-767:pb-[60px]
  component:[&.home-page-after-hero]:pt-0
`}>
      <HomeCatalogStatus {...catalog} empty={newestProducts.length === 0} />
      {discountedProducts.length > 0 && <ProductSection id="giam-gia" title="ĐANG GIẢM GIÁ" products={discountedProducts} viewAllTo={`${paths.products}?sort=discount-desc`} actionLabel="Mua ngay" maxRows={1} />}

      {featuredCategories.length > 0 && <section className="featured-categories component:mt-[48px] component:max-767:mt-[32px]" aria-label="Danh mục sản phẩm">
        <ul className={`
featured-category-grid
  component:mt-[28px] component:grid component:grid-cols-[repeat(6,_minmax(0,_1fr))] component:[gap:20px] component:max-1023:grid-cols-[repeat(3,_minmax(0,_1fr))]
  component:max-1023:[gap:12px] component:max-767:mt-[20px] component:max-767:grid-cols-[repeat(3,_minmax(0,_1fr))] component:max-767:[gap:10px]
  component:[.home-page-after-hero_&]:grid-cols-[repeat(auto-fit,_minmax(132px,_1fr))] component:max-1023:[.home-page-after-hero_&]:grid-cols-[repeat(3,_minmax(0,_1fr))]
`}>
          {featuredCategories.map((category) => (
            <li key={category.id}><Link className={`
category-card
  component:flex component:min-h-[130px] component:flex-col component:items-center component:justify-center component:text-[length:14px] component:[font-weight:500]
  component:[padding:14px] component:[border-radius:12px] component:[border:1px_solid_#e7e7e7] component:[gap:12px] component:[&:hover]:[border-color:#8b8b8b]
  component:[&:hover]:[background:#fafafa] component:max-767:min-h-[118px] component:max-767:text-[length:12px] component:max-767:[padding:12px_6px_12px_6px]
  component:max-767:[gap:10px] component:[.home-page-after-hero_&]:min-h-[190px] component:[.home-page-after-hero_&]:text-[length:16px]
  component:[.home-page-after-hero_&]:text-[color:#363632] component:[.home-page-after-hero_&]:[border-radius:0]
  component:[.home-page-after-hero_&]:[border:0_none_currentColor] component:[.home-page-after-hero_&]:[gap:16px]
  component:[.home-page-after-hero_&]:[background:transparent] component:[.home-page-after-hero_&:hover]:[background:transparent]
  component:max-767:[.home-page-after-hero_&]:min-h-[142px] component:max-767:[.home-page-after-hero_&]:text-[length:14px]
  component:max-767:[.home-page-after-hero_&]:[gap:12px]
`} to={catalogPathForHomeCategory(category)}>
              <span className={`
category-symbol
  component:grid component:h-[70px] component:w-[70px] component:place-items-center component:text-[color:#505050] component:[border-radius:12px]
  component:[background:var(--color-hero)] component:max-767:h-[58px] component:max-767:w-[58px] component:[.home-page-after-hero_&]:h-[130px]
  component:[.home-page-after-hero_&]:w-[130px] component:[.home-page-after-hero_&]:max-w-full component:[.home-page-after-hero_&]:text-[color:#54544d]
  component:[.home-page-after-hero_&]:[border-radius:0] component:[.home-page-after-hero_&]:[background:transparent] component:max-767:[.home-page-after-hero_&]:h-[96px]
  component:max-767:[.home-page-after-hero_&]:w-[96px]
`}>
                {categoryImages[homeCategoryRole(category)] ? (
                  <img className={(`category-image${homeCategoryRole(category) === 'laptop' ? ' category-image-laptop' : ''}` || '') + " component:[.home-page-after-hero_&]:block component:[.home-page-after-hero_&]:h-full component:[.home-page-after-hero_&]:w-full component:[.home-page-after-hero_&]:object-contain component:[.home-page-after-hero_&]:[border-radius:inherit] component:[.home-page-after-hero_&:where(.category-image-laptop)]:[transform:scale(1.3)]"} src={categoryImages[homeCategoryRole(category)]} alt="" loading="lazy" decoding="async" />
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
