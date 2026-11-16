import { Link } from 'react-router-dom';
import { categories, categoryPath, paths } from '../../config/storefront.js';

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

function FullFooter() {
  return (
    <footer className="site-footer site-footer-full">
      <div className="store-container">
        <div className="footer-grid">
          <div className="footer-about">
            <Link className="brand" to={paths.home} aria-label="TECHSTORE — Trang chủ">TECH<span>STORE</span></Link>
            <p>TechStore – Đồng hành cùng trải nghiệm công nghệ của bạn.</p>
            <address>Địa chỉ: [Địa chỉ cửa hàng].<br />Hotline: 1900 XXXX.<br />Email: support@techstore.example.</address>
            <div className="footer-socials" aria-label="Mạng xã hội minh họa">
              <span aria-label="Facebook">f</span>
              <span aria-label="YouTube"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3Z" fill="currentColor" stroke="none" /></svg></span>
              <span aria-label="TikTok">♪</span>
            </div>
          </div>
          {fullFooterGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2>{group.title}</h2>
              <ul className="footer-links">{group.items.map((item) => <li key={item.label}>{item.to ? <Link to={item.to}>{item.label}</Link> : <span>{item.label}</span>}</li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="footer-bottom">
          <div><p>© 2026 TechStore. All rights reserved.</p><p>Website đồ án thương mại điện tử – Dữ liệu minh họa</p></div>
          <div className="footer-payments"><p>Thanh toán minh họa • Chưa tích hợp</p><div className="payment-methods"><span>Visa</span><span className="payment-circles" aria-label="Mastercard"><i /><i /></span><span>MoMo</span><span>VNPay</span></div></div>
        </div>
      </div>
    </footer>
  );
}

export default function Footer({ variant = 'compact' }) {
  if (variant === 'full') return <FullFooter />;

  return (
    <footer className="site-footer">
      <div className="store-container">
        <div className="footer-grid">
          <div className="footer-about">
            <Link className="brand" to={paths.home} aria-label="TECHSTORE — Trang chủ">TECH<span>STORE</span></Link>
            <p>Laptop, điện thoại, tai nghe và phụ kiện.</p>
          </div>
          <nav aria-label="Danh mục sản phẩm">
            <h2>Sản phẩm</h2>
            <ul className="footer-links">
              {categories.map((category) => <li key={category.slug}><Link to={categoryPath(category.slug)}>{category.label}</Link></li>)}
              <li><Link to={paths.products}>Tất cả sản phẩm</Link></li>
            </ul>
          </nav>
          <nav aria-label="Tài khoản">
            <h2>Tài khoản</h2>
            <ul className="footer-links">
              <li><Link to={paths.login}>Đăng nhập</Link></li>
              <li><Link to={paths.register}>Đăng ký</Link></li>
            </ul>
          </nav>
        </div>
        <div className="footer-bottom"><p>© 2026 TechStore</p></div>
      </div>
    </footer>
  );
}
