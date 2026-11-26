import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { categories, footerLinks, paths } from '../config/storefront.js';
import StoreIcon from '../components/StoreIcon.jsx';

const titles = {
  [paths.login]: 'Đăng nhập',
  [paths.cart]: 'Giỏ hàng',
  [paths.checkout]: 'Đặt hàng',
  [paths.wishlist]: 'Yêu thích',
  [paths.promotions]: 'Khuyến mãi',
  ...Object.fromEntries(footerLinks.map((link) => [link.to, link.label])),
};

export default function IntegrationPreviewPage() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const category = categories.find((item) => item.slug === params.get('danhMuc'));
  const query = params.get('q');
  const isProducts = pathname === paths.products;
  const isDetail = pathname.startsWith(`${paths.products}/`);
  const isContact = pathname === '/lien-he';
  const title = isProducts
    ? (query ? 'Kết quả tìm kiếm' : category?.label ?? 'Tất cả sản phẩm')
    : isDetail ? 'Chi tiết sản phẩm' : titles[pathname] ?? 'Không tìm thấy trang';
  const isKnown = isProducts || isDetail || Boolean(titles[pathname]);

  return (
    <div className={`
store-container integration-page
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:pt-[30px] component:pb-[48px]
  component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)]
`}>
      <nav className={`
breadcrumb
  component:flex component:flex-wrap component:text-[length:12px] component:text-[color:var(--color-muted)] component:[line-height:22px] component:[gap:12px]
  component:[&_a:hover]:text-[color:var(--color-brand)] component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[line-height:22px]
  component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&_a]:text-[color:var(--cart-brand)]
  override:[.cart-view_&_a:hover]:text-[color:var(--cart-brand-hover)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:text-[color:var(--co-muted)]
`} aria-label="Đường dẫn">
        <Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span>
      </nav>
      <section className={`
integration-panel
  component:mt-[24px] component:[overflow-wrap:anywhere] component:[padding:48px] component:[border-radius:12px] component:[border:1px_solid_var(--color-line)]
  component:[background:var(--color-surface)] component:[&_h1]:mt-[10px] component:[&_h1]:mb-[16px] component:[&_h1]:text-[length:30px] component:[&_h1]:[line-height:1.3]
  component:[&_h1]:[font-weight:700] component:[&_>_p:not(.hero-eyebrow)]:mt-[12px] component:[&_>_p:not(.hero-eyebrow)]:[line-height:24px]
  component:[&_>_p:not(.hero-eyebrow)]:text-[color:var(--color-muted)] component:max-767:[padding:28px_22px_28px_22px] component:max-767:[&_h1]:text-[length:26px]
`} aria-labelledby="integration-title">
        {!isKnown && <p className="hero-eyebrow component:text-[length:12px] component:text-[color:var(--color-brand)] component:[line-height:18px] component:[font-weight:700]">404</p>}
        <h1 id="integration-title">{title}</h1>
        {isProducts && query && <p className="search-preview">Từ khóa: <strong>{query}</strong></p>}
        <p>{isContact ? 'Kết nối với TechStore qua các mạng xã hội.' : isKnown ? 'Trang này hiện chưa có nội dung.' : 'Trang bạn tìm hiện không có. Vui lòng quay lại trang chủ.'}</p>
        {isContact && <div className="contact-socials component:mt-[24px] component:flex component:flex-wrap component:gap-[12px] component:[&_>_div]:flex component:[&_>_div]:min-h-[64px] component:[&_>_div]:items-center component:[&_>_div]:gap-[12px] component:[&_>_div]:rounded-[12px] component:[&_>_div]:border component:[&_>_div]:border-[var(--color-line)] component:[&_>_div]:bg-white component:[&_>_div]:px-[20px] component:[&_>_div]:py-[14px] component:[&_>_div]:font-semibold" role="group" aria-label="Mạng xã hội">
          <div><StoreIcon name="facebook" size={28} className="component:text-[#1877f2]" /><span>Facebook</span></div>
          <div><StoreIcon name="youtube" size={28} className="component:text-[#ff0000]" /><span>YouTube</span></div>
          <div><StoreIcon name="tiktok" size={28} className="component:text-[#172133]" /><span>TikTok</span></div>
        </div>}
        <Link className={`
primary-button
  component:inline-flex component:min-h-[44px] component:items-center component:justify-center component:text-[length:14px] component:text-[color:white]
  component:[line-height:22px] component:[font-weight:600] component:[transition:background_.15s] component:[padding:11px_24px_11px_24px] component:[border-radius:7px]
  component:[border:1px_solid_transparent] component:[gap:12px] component:[background:#242424] component:[&:hover]:[background:#414141] component:[&:disabled]:[cursor:wait]
  component:[&:disabled]:opacity-[.65] component:[.hero-copy_&]:mt-[28px] component:[.hero-copy_&]:min-h-[42px] component:[.hero-copy_&]:text-[length:12px]
  component:[.hero-copy_&]:[padding:9px_14px_9px_14px] component:[.catalog-filters_&]:mt-[4px] component:[.catalog-filters_&]:min-h-[40px]
  component:[.catalog-filters_&]:text-[length:13px] component:[.catalog-filters_&]:[padding:8px_12px_8px_12px] component:[.catalog-empty_&]:mt-[24px]
  component:[.integration-panel_&]:mt-[28px] component:[.cart-empty_>_&]:min-w-[220px] component:[.cart-empty_>_&]:text-[length:13px]
  component:max-767:[.cart-empty_>_&]:w-full component:max-767:[.cart-empty_>_&]:min-w-0 override:[.cart-view_&]:min-h-[48px] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:text-[color:var(--cart-card)] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[font-weight:600]
  override:[.cart-view_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.cart-view_&]:[border-radius:10px]
  override:[.cart-view_&]:[border:1px_solid_var(--cart-brand)] override:[.cart-view_&]:[background:var(--cart-brand)]
  override:[.cart-view_&:hover:enabled]:[border-color:var(--cart-brand-hover)] override:[.cart-view_&:hover:enabled]:[background:var(--cart-brand-hover)]
  override:[.cart-view_a&:hover]:[border-color:var(--cart-brand-hover)] override:[.cart-view_a&:hover]:[background:var(--cart-brand-hover)]
  override:[.cart-view_&:active]:[transform:translateY(1px)] override:motion-reduce:[.cart-view_&:active]:[transform:none] override:[.co-page_&]:min-h-[48px]
  override:[.co-page_&]:text-[length:14px] override:[.co-page_&]:text-[color:var(--co-card)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:[font-weight:600]
  override:[.co-page_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.co-page_&]:[padding:11px_16px_11px_16px]
  override:[.co-page_&]:[border-radius:10px] override:[.co-page_&]:[border:1px_solid_var(--co-brand)] override:[.co-page_&]:[background:var(--co-brand)]
  override:[.co-page_&:hover:enabled]:text-[color:var(--co-card)] override:[.co-page_&:hover:enabled]:[border-color:var(--co-brand-hover)]
  override:[.co-page_&:hover:enabled]:[background:var(--co-brand-hover)] override:[.co-page_a&:hover]:text-[color:var(--co-card)]
  override:[.co-page_a&:hover]:[border-color:var(--co-brand-hover)] override:[.co-page_a&:hover]:[background:var(--co-brand-hover)]
  override:[.co-page_&:active:enabled]:[transform:translateY(1px)] override:[.co-page_&:disabled]:[cursor:not-allowed]
  override:[.co-page_&:disabled]:text-[color:var(--co-disabled)] override:[.co-page_&:disabled]:opacity-[1] override:[.co-page_&:disabled]:[border-color:var(--co-border)]
  override:[.co-page_&:disabled]:[background:var(--co-surface)] override:motion-reduce:[.co-page_&:active:enabled]:[transform:none]
  override:[.admin-shell_&]:[background:var(--color-brand)] override:[.admin-access-page_&]:[background:var(--color-brand)]
  override:[.admin-shell_&:hover]:[background:#1d4ed8] override:[.admin-access-page_&:hover]:[background:#1d4ed8]
  override:[.category-form-actions_&]:[padding:10px_18px_10px_18px] override:[.product-actions_&]:[padding:10px_16px_10px_16px]
  override:[.product-actions_&]:[border-radius:7px] override:[.admin-users-search_&]:min-h-[40px] override:[.admin-users-search_&]:text-[length:13px]
  override:[.admin-users-search_&]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&]:min-h-[44px] override:[.profile-card_&]:self-start
`} to={paths.home}>Về trang chủ <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  );
}
