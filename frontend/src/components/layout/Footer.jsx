import { Link } from 'react-router-dom';
import { paths } from '../../config/storefront.js';

const fullFooterGroups = [
  { title: 'Hỗ trợ khách hàng', items: [
    { label: 'Trung tâm hỗ trợ', to: '/ho-tro' },
    { label: 'Hướng dẫn mua hàng' },
    { label: 'Hướng dẫn thanh toán' },
    { label: 'Hướng dẫn theo dõi đơn hàng' },
    { label: 'Câu hỏi thường gặp (FAQ)' },
  ] },
  { title: 'Chính sách', items: [
    { label: 'Chính sách bảo hành' },
    { label: 'Chính sách đổi trả', to: '/doi-tra' },
    { label: 'Chính sách giao hàng', to: '/chinh-sach-giao-hang' },
    { label: 'Chính sách bảo mật' },
    { label: 'Điều khoản sử dụng' },
  ] },
  { title: 'Về TechStore', items: [
    { label: 'Giới thiệu' },
    { label: 'Liên hệ', to: '/lien-he' },
    { label: 'Tin tức công nghệ' },
    { label: 'Sản phẩm mới', to: paths.products },
    { label: 'Chương trình khuyến mãi', to: paths.promotions },
  ] },
];

export default function Footer() {
  return (
    <footer className={`
site-footer site-footer-full
  component:pt-[34px] component:pb-[24px] component:text-[color:#b9c0cc] component:[background:var(--color-footer)] component:max-767:pt-[30px] component:max-767:pb-[24px]
`}>
      <div className="store-container component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)]">
        <div className={`
footer-grid
  component:grid component:grid-cols-[1.5fr_1fr_1fr] component:[gap:46px] component:[&_nav_h2]:text-[length:15px] component:[&_nav_h2]:text-[color:#f3f4f6]
  component:[&_nav_h2]:[line-height:24px] component:[&_nav_h2]:[font-weight:600] component:[.site-footer-full_&]:grid-cols-[1.35fr_1fr_.9fr_1fr]
  component:max-1199:[gap:30px] component:max-1023:[.site-footer-full_&]:grid-cols-[repeat(2,_minmax(0,_1fr))] component:max-1023:grid-cols-[repeat(2,_minmax(0,_1fr))]
  component:max-1023:gap-y-[32px] component:max-1023:gap-x-[50px] component:max-767:[.site-footer-full_&_nav:last-child]:[grid-column:1_/_-1] component:max-767:gap-y-[30px]
  component:max-767:gap-x-[24px] component:max-767:[&_nav_h2]:text-[length:14px]
`}>
          <div className={`
footer-about
  component:[&_>_p]:mt-[14px] component:[&_>_p]:max-w-[290px] component:[&_>_p]:text-[length:13px] component:[&_>_p]:[line-height:22px]
  component:[.site-footer-full_&_address]:mt-[12px] component:[.site-footer-full_&_address]:text-[length:13px] component:[.site-footer-full_&_address]:[line-height:26px]
  component:[.site-footer-full_&_address]:[overflow-wrap:anywhere] component:[.site-footer-full_&_address]:[font-style:normal] component:max-1023:[grid-column:1_/_-1]
  component:max-767:[grid-column:1_/_-1]
`}>
            <Link className={`
brand
  component:inline-block component:w-fit component:text-[length:26px] component:text-[color:#172133] component:[line-height:1.2] component:[font-weight:700]
  component:[--tw-tracking:-.7px] component:tracking-[-.7px] component:[&_span]:text-[color:var(--color-brand)] component:[.site-footer_&]:text-[length:26px]
  component:[.site-footer_&]:text-[color:#f4f5f8] component:[.site-footer_&_span]:text-[color:#f6d94f] component:max-767:text-[length:24px]
  component:[.site-header_&]:shrink-[0] component:[.site-header_&]:text-[length:23px] component:max-767:[.site-header_&]:text-[length:21px]
  override:[.admin-header_&_small]:text-[length:17px] override:[.admin-header_&_small]:text-[color:var(--color-muted)] override:[.admin-header_&_small]:[font-weight:500]
  override:[.admin-header_&_small]:[--tw-tracking:0] override:[.admin-header_&_small]:tracking-[0] override:max-767:[.admin-header_&]:text-[length:21px]
  override:max-767:[.admin-header_&_small]:mt-[3px] override:max-767:[.admin-header_&_small]:block override:max-767:[.admin-header_&_small]:text-[length:11px]
`} to={paths.home} aria-label="TECHSTORE — Trang chủ">TECH<span>STORE</span></Link>
            <p>TechStore – Đồng hành cùng trải nghiệm công nghệ của bạn.</p>
            <address>Địa chỉ: [Địa chỉ cửa hàng].<br />Hotline: 1900 XXXX.<br />Email: support@techstore.example.</address>
            <div className={`
footer-socials
  component:mt-[12px] component:flex component:[gap:10px] component:[&_>_span]:grid component:[&_>_span]:h-[32px] component:[&_>_span]:w-[32px]
  component:[&_>_span]:place-items-center component:[&_>_span]:text-[length:23px] component:[&_>_span]:text-[color:#f3f4f6] component:[&_>_span]:[font-weight:700]
  component:[&_>_span]:[border-radius:6px] component:[&_>_span]:[background:#243044]
`} aria-label="Mạng xã hội minh họa">
              <span aria-label="Facebook">f</span>
              <span aria-label="YouTube"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3Z" fill="currentColor" stroke="none" /></svg></span>
              <span aria-label="TikTok">♪</span>
            </div>
          </div>
          {fullFooterGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2>{group.title}</h2>
              <ul className={`
footer-links
  component:mt-[18px] component:grid component:text-[length:13px] component:[line-height:20px] component:[gap:12px] component:[&_a:hover]:text-[color:white]
  component:[&_a:hover]:underline-offset-[3px] component:[&_a:hover]:[text-decoration-line:underline] component:[&_a:hover]:[text-decoration-style:solid]
  component:[&_a:hover]:[text-decoration-color:currentColor] component:[&_a:hover]:[text-decoration-thickness:auto] component:max-767:mt-[14px]
  component:max-767:text-[length:12px] component:max-767:[gap:10px]
`}>{group.items.map((item) => <li key={item.label}>{item.to ? <Link to={item.to}>{item.label}</Link> : <span>{item.label}</span>}</li>)}</ul>
            </nav>
          ))}
        </div>
        <div className={`
footer-bottom
  component:flex component:flex-wrap component:items-end component:mt-[24px] component:justify-between component:pt-[24px] component:text-[length:12px]
  component:[border-top-width:1px] component:[border-top-style:solid] component:[border-top-color:#334052] component:[line-height:23px] component:[gap:24px]
  component:[.site-footer-full_&_>_div_>_p_+_p]:mt-[2px] component:max-767:items-start component:max-767:pt-[20px] component:max-767:text-[length:11px]
  component:max-767:[gap:20px]
`}>
          <div><p>© 2026 TechStore. All rights reserved.</p><p>Website đồ án thương mại điện tử</p></div>
          <div className="footer-payments component:[&_>_p]:text-[length:11px] component:[&_>_p]:text-[color:#a4adbd]"><p>Thanh toán minh họa • Chưa tích hợp</p><div className={`
payment-methods
  component:mt-[3px] component:flex component:items-center component:[gap:8px] component:[&_>_span]:flex component:[&_>_span]:h-[30px] component:[&_>_span]:min-w-[64px]
  component:[&_>_span]:items-center component:[&_>_span]:justify-center component:[&_>_span]:pl-[12px] component:[&_>_span]:pr-[12px] component:[&_>_span]:text-[length:11px]
  component:[&_>_span]:text-[color:#172133] component:[&_>_span]:[font-weight:700] component:[&_>_span]:[border-radius:3px] component:[&_>_span]:[background:#f5f7fc]
  component:[&_>_span:first-child]:text-[length:15px] component:max-479:[gap:6px] component:max-479:[&_>_span]:min-w-[58px] component:max-479:[&_>_span]:pl-[10px]
  component:max-479:[&_>_span]:pr-[10px]
`}><span>Visa</span><span className={`
payment-circles
  component:[.payment-methods_&]:min-w-[84px] component:[&_i]:h-[16px] component:[&_i]:w-[16px] component:[&_i]:[border-radius:50%] component:[&_i]:[background:#536174]
  component:[&_i_+_i]:ml-[-5px] component:[&_i_+_i]:[background:#9ba7b7] component:max-479:[.payment-methods_&]:min-w-[70px]
`} aria-label="Mastercard"><i /><i /></span><span>MoMo</span><span>VNPay</span></div></div>
        </div>
      </div>
    </footer>
  );
}
