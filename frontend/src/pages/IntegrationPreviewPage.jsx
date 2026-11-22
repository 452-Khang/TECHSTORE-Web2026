import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { categories, footerLinks, paths } from '../config/storefront.js';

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
  const title = isProducts
    ? (query ? 'Kết quả tìm kiếm' : category?.label ?? 'Tất cả sản phẩm')
    : isDetail ? 'Chi tiết sản phẩm' : titles[pathname] ?? 'Không tìm thấy trang';
  const isKnown = isProducts || isDetail || Boolean(titles[pathname]);

  return (
    <div className="store-container integration-page">
      <nav className="breadcrumb" aria-label="Đường dẫn">
        <Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span>
      </nav>
      <section className="integration-panel" aria-labelledby="integration-title">
        {!isKnown && <p className="hero-eyebrow">404</p>}
        <h1 id="integration-title">{title}</h1>
        {isProducts && query && <p className="search-preview">Từ khóa: <strong>{query}</strong></p>}
        <p>{isKnown ? 'Trang này hiện chưa có nội dung.' : 'Trang bạn tìm hiện không có. Vui lòng quay lại trang chủ.'}</p>
        <Link className="primary-button" to={paths.home}>Về trang chủ <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  );
}
