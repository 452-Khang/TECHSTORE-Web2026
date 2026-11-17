import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import ProductCard from '../components/products/ProductCard.jsx';
import { categoryPath, paths } from '../config/storefront.js';
import { getProductDetail, getRelatedProducts } from '../data/productDetails.js';
import { useAuthSession } from '../services/authSession.js';
import { useAddToCart } from '../services/useAddToCart.js';
import './product-detail.css';

const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);
const views = ['Tổng quan', 'Màn hình', 'Bàn phím', 'Kết nối'];
const categoryIcons = { laptop: 'laptop', pc: 'desktop', 'dien-thoai': 'dien-thoai', 'tai-nghe': 'tai-nghe', 'phu-kien': 'phu-kien', 'o-cung': 'o-cung' };

function ProductVisual({ product, view = 0, thumbnail = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const isLaptop = product.categorySlug === 'laptop';
  if (isLaptop && view > 0 && !thumbnail) {
    return <svg className="detail-illustration" width="184" height="184" viewBox="0 0 184 184" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {view === 1 && <><rect x="20" y="26" width="144" height="105" rx="9" /><path d="M73 150h38M92 131v19M26 43h132" /></>}
      {view === 2 && <><rect x="12" y="39" width="160" height="105" rx="8" /><path d="M35 59h114M35 80h114M35 101h114M49 123h86M49 57v43M77 57v43M105 57v43M133 57v43" /></>}
      {view === 3 && <><rect x="12" y="62" width="160" height="60" rx="8" /><rect x="29" y="81" width="29" height="20" rx="2" /><rect x="73" y="85" width="21" height="12" rx="5" /><path d="M111 84h18v16h-18z" /><circle cx="151" cy="92" r="6" /></>}
    </svg>;
  }
  if (categoryIcons[product.categorySlug]) return <StoreIcon name={categoryIcons[product.categorySlug]} size={thumbnail ? 44 : 184} className="detail-illustration" />;
  return product.image && !imageFailed ? <img className="detail-photo" src={product.image} alt={thumbnail ? '' : product.name} onError={() => setImageFailed(true)} /> : <StoreIcon name="products" size={thumbnail ? 44 : 120} />;
}

function ProductDetail({ product }) {
  const navigate = useNavigate();
  const [variantIndex, setVariantIndex] = useState(0);
  const [color, setColor] = useState(product.colors[0] || '');
  const [view, setView] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState(null);
  const session = useAuthSession();
  const addToCart = useAddToCart();
  const variant = product.variants[variantIndex];
  const maxQuantity = Math.min(product.stock ?? 99, 99);
  const hasDiscount = variant.originalPrice > variant.price;
  const isLaptop = product.categorySlug === 'laptop';
  const galleryLabels = isLaptop ? views : ['Tổng quan', 'Chi tiết', 'Mặt sau', 'Kết nối'];
  const related = getRelatedProducts(product.slug);
  const categoryUrl = ['pc', ''].includes(product.categorySlug) ? paths.products : categoryPath(product.categorySlug);

  useEffect(() => {
    document.title = product.name + ' | TECHSTORE';
    return () => { document.title = 'TECHSTORE'; };
  }, [product.name]);

  async function purchase(openCart) {
    if (!session) {
      navigate(paths.login, {
        state: { returnTo: paths.products + '/' + encodeURIComponent(product.slug), returnProduct: product },
      });
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) {
      setFeedback({ type: 'error', message: 'Vui lòng chọn số lượng từ 1 đến ' + maxQuantity + '.' });
      return;
    }
    try {
      const result = await addToCart(product.id, quantity);
      if (!result.ok) return;
      setFeedback({ type: 'success', message: 'Đã thêm ' + quantity + ' sản phẩm vào giỏ hàng.' });
      if (openCart) navigate(paths.cart);
    } catch (error) { setFeedback({ type: 'error', message: error.message }); }
  }

  return <div className="store-container product-detail-page">
    <nav className="breadcrumb" aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><Link to={categoryUrl}>{product.categoryLabel}</Link><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></nav>
    <div className="detail-top-grid">
      <section className="detail-gallery" aria-label="Hình ảnh sản phẩm">
        <figure className={'detail-main-image' + (color === 'Bạc' ? ' is-silver' : '')}>
          <ProductVisual product={product} view={view} />
          <figcaption aria-live="polite">{product.name}{color && ' · ' + color}{view > 0 && ' · ' + galleryLabels[view]}</figcaption>
        </figure>
        <div className="detail-thumbnails" aria-label="Chọn góc xem">
          {galleryLabels.map((label, index) => <button key={label} type="button" aria-label={'Xem ' + label.toLocaleLowerCase('vi-VN')} aria-pressed={view === index} onClick={() => setView(index)}><ProductVisual product={product} thumbnail /><span>{label}</span></button>)}
        </div>
      </section>
      <section className="detail-summary" aria-labelledby="product-detail-title">
        <p className="detail-identity">{product.brand && <span>Thương hiệu: {product.brand}</span>}<span>Mã SP: {product.sku}</span></p>
        <h1 id="product-detail-title">{product.name}</h1>
        <p className="detail-subtitle">{product.screen ? 'Laptop ' + product.screen + ' · RAM ' + variant.ram + ' · ' + variant.storage : product.categoryLabel}</p>
        <div className="detail-rating">{product.rating != null ? <a href="#detail-reviews">★ {product.rating} / 5{product.reviewCount != null && ' · ' + product.reviewCount + ' đánh giá'}</a> : <a href="#detail-reviews">Chưa có đánh giá</a>}{product.sold != null && <span>· Đã bán {product.sold}+</span>}</div>
        <div className="detail-price" aria-live="polite"><strong>{money(variant.price)}</strong>{hasDiscount && <del>{money(variant.originalPrice)}</del>}</div>
        <p className="detail-stock">{product.stock > 0 ? 'Còn hàng · Sẵn sàng giao' : 'Thông tin sản phẩm minh họa'}</p>
        <div className="detail-purchase-options">
          <fieldset className="detail-variants"><legend>Phiên bản</legend><div>{product.variants.map((option, index) => <button type="button" key={option.label} aria-pressed={variantIndex === index} onClick={() => { setVariantIndex(index); setFeedback(null); }}>{option.label}</button>)}</div></fieldset>
          {product.colors.length > 0 && <fieldset className="detail-colors"><legend>Màu sắc</legend><div>{product.colors.map((option) => <button type="button" key={option} aria-pressed={color === option} onClick={() => { setColor(option); setFeedback(null); }}>{option}</button>)}</div></fieldset>}
          <div className="detail-quantity-row"><label htmlFor="detail-quantity">Số lượng</label><div className="detail-quantity"><button type="button" aria-label="Giảm số lượng" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button><input id="detail-quantity" type="number" min="1" max={maxQuantity} step="1" inputMode="numeric" value={quantity} onChange={(event) => { const raw = event.target.value; setQuantity(raw === '' ? '' : Number(raw)); setFeedback(null); }} onBlur={() => setQuantity((value) => Math.max(1, Math.min(maxQuantity, Math.floor(Number(value) || 1))))} /><button type="button" aria-label="Tăng số lượng" disabled={quantity >= maxQuantity} onClick={() => setQuantity((value) => Math.min(maxQuantity, Number(value) + 1))}>+</button></div><span className="detail-muted">Tối thiểu 1 sản phẩm</span></div>
        </div>
        <div className="detail-actions"><button type="button" className="detail-add-button" onClick={() => purchase(false)}>Thêm vào giỏ</button><button type="button" className="primary-button" onClick={() => purchase(true)}>Mua ngay</button></div>
        {feedback && <div className={'detail-feedback detail-feedback-' + feedback.type} role={feedback.type === 'error' ? 'alert' : 'status'}><p>{feedback.message}</p>{feedback.type === 'success' && <button type="button" className="detail-text-button" onClick={() => navigate(paths.cart)}>Xem giỏ hàng</button>}</div>}
      </section>
    </div>
    <div className="detail-information-grid">
      <section className="detail-panel" aria-labelledby="detail-description-title"><h2 id="detail-description-title">Mô tả</h2><p>{product.screen ? 'Laptop mỏng nhẹ cho học tập và làm việc, thiết kế tối giản, hiệu năng ổn định. RAM ' + variant.ram + ' và ' + variant.storage + ' đáp ứng nhu cầu đa nhiệm hằng ngày.' : product.name + ' thuộc danh mục ' + product.categoryLabel.toLocaleLowerCase('vi-VN') + ' tại TechStore.'}</p><p className="detail-note">{product.screen ? 'Cấu hình minh họa cho phiên bản đang chọn.' : 'Thông tin chi tiết đang được cập nhật.'}</p></section>
      <section className="detail-panel" aria-labelledby="detail-specs-title"><h2 id="detail-specs-title">Thông số kỹ thuật</h2><dl className="detail-specs">{product.screen ? <><div><dt>Màn hình</dt><dd>{product.screen}</dd></div><div><dt>Bộ nhớ RAM</dt><dd>{variant.ram}</dd></div><div><dt>Ổ lưu trữ</dt><dd>{variant.storage}</dd></div></> : <><div><dt>Danh mục</dt><dd>{product.categoryLabel}</dd></div>{product.brand && <div><dt>Thương hiệu</dt><dd>{product.brand}</dd></div>}<div><dt>Mã sản phẩm</dt><dd>{product.sku}</dd></div></>}</dl></section>
    </div>
    <section className="detail-reviews" id="detail-reviews" aria-labelledby="detail-reviews-title"><div><h2 id="detail-reviews-title">Đánh giá khách hàng</h2><p>{product.rating != null ? '★ ' + product.rating + ' / 5' + (product.reviewCount != null ? ' · ' + product.reviewCount + ' đánh giá' : '') : 'Chưa có đánh giá'}</p></div>{product.screen ? <article><h3>Nguyễn Minh · <span aria-label="5 trên 5 sao">★★★★★</span></h3><p>Máy gọn nhẹ, phù hợp cho công việc và học tập. (Đánh giá mẫu)</p></article> : <p className="detail-muted">{product.rating != null ? 'Nội dung đánh giá đang được cập nhật.' : 'Chưa có nội dung đánh giá cho sản phẩm này.'}</p>}</section>
    <section className="detail-related" aria-labelledby="detail-related-title"><h2 id="detail-related-title">Sản phẩm liên quan</h2><ul className="product-grid home-product-grid">{related.map((item) => <li key={item.slug}><ProductCard product={item} actionLabel="Mua ngay" /></li>)}</ul></section>
  </div>;
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const location = useLocation();
  const product = getProductDetail(slug, location.state?.product);
  if (!product) return <div className="store-container integration-page"><section className="integration-panel"><p className="hero-eyebrow">404</p><h1>Không tìm thấy sản phẩm</h1><p>Sản phẩm trong đường dẫn này chưa có thông tin.</p><Link className="primary-button" to={paths.products}>Xem tất cả sản phẩm</Link></section></div>;
  return <ProductDetail key={slug} product={product} />;
}
