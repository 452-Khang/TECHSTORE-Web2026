import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '../config/storefront.js';
import { formatDiscountPercent } from '../services/productPresentation.js';
import StoreIcon from './StoreIcon.jsx';
import ImagePlaceholder from './ImagePlaceholder.jsx';
import HeroMarqueeBackground from './HeroMarqueeBackground.jsx';
import './home-hero.css';

function HeroImage({ product, priority }) {
  const [failed, setFailed] = useState(false);
  return product.image && !failed
    ? <img className="home-hero-image" src={product.image} alt={product.name} width="1080" height="1350"
      fetchPriority={priority ? 'high' : 'low'} decoding="async" onError={() => setFailed(true)} />
    : <ImagePlaceholder className="home-hero-placeholder" label="Chưa có ảnh" />;
}

export default function HomeHero({ products = [], maximumDiscountPercent = null }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const index = products.length ? activeSlide % products.length : 0;
  const currentProduct = products[index];
  const promotion = formatDiscountPercent(maximumDiscountPercent);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function updateMotion() { setReducedMotion(media.matches); }
    updateMotion();
    media.addEventListener('change', updateMotion);
    return () => media.removeEventListener('change', updateMotion);
  }, []);

  useEffect(() => {
    if (products.length < 2 || paused || hovered || focused || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveSlide((current) => (current + 1) % products.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [products.length, paused, hovered, focused, reducedMotion]);

  return (
    <section className="home-hero" aria-labelledby="home-hero-title" aria-roledescription="trình chiếu"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="home-hero-blob hero-blob-yellow" aria-hidden="true" />
      <div className="home-hero-blob hero-blob-blue" aria-hidden="true" />
      <HeroMarqueeBackground paused={paused} />
      <div className="home-hero-content">
        <div className="home-hero-copy">
          <h1 id="home-hero-title">{promotion
            ? <>SĂN DEAL<br />CÔNG NGHỆ,<br /><span className="hero-title-lead">GIẢM ĐẾN </span><span className="hero-discount">{promotion}</span></>
            : <>KHÁM PHÁ<br />CÔNG NGHỆ<br /><span className="hero-title-lead">CHO MỌI NGÀY</span></>}</h1>
          <p className="home-hero-description">Tìm sản phẩm phù hợp cho học tập, làm việc và giải trí tại TECHSTORE.</p>
          <div className="home-hero-actions">
            <Link className="home-hero-cta" to={promotion ? paths.products + '?sort=discount-desc' : paths.products}>
              {promotion ? 'Khám phá ưu đãi' : 'Mua sắm ngay'} <StoreIcon name="arrow" size={18} />
            </Link>
          </div>
        </div>
        <div className="home-hero-visual">
          <div className="hero-product-halo" aria-hidden="true" />
          <div className="home-hero-images" aria-live={paused || focused ? 'polite' : 'off'}>
            {products.length ? products.map((product, slideIndex) =>
              <div className={'home-hero-slide' + (slideIndex === index ? ' is-active' : '')}
                key={product.id} aria-hidden={slideIndex !== index} role="group" aria-roledescription="trang chiếu"
                aria-label={(slideIndex + 1) + ' / ' + products.length}>
                <Link className="home-hero-product-link" to={paths.products + '/' + encodeURIComponent(product.slug)}
                  state={{ product }} tabIndex={slideIndex === index ? 0 : -1}>
                  <HeroImage key={product.image} product={product} priority={slideIndex === 0} />
                  <span className="home-hero-product-name">{product.name}</span>
                </Link>
              </div>)
              : <div className="home-hero-empty" aria-hidden="true"><StoreIcon name="products" size={160} /></div>}
          </div>
          {promotion && <div className="hero-badge-position hero-sale-position">
            <div className="hero-floating-badge hero-sale-badge"><span>Ưu đãi đến</span><strong>-{promotion}</strong></div>
          </div>}
          {currentProduct?.brand && <div className="hero-badge-position hero-new-position">
            <div className="hero-floating-badge hero-new-badge" title={currentProduct.brand}><span aria-hidden="true" /><strong>{currentProduct.brand}</strong></div>
          </div>}
          {Number.isSafeInteger(currentProduct?.stock) && <div className="hero-badge-position hero-warranty-position">
            <div className="hero-floating-badge hero-warranty-badge"><StoreIcon name="products" size={24} />
              <span>Tình trạng<strong>{currentProduct.stock > 0 ? 'Còn hàng' : 'Tạm hết hàng'}</strong></span>
            </div>
          </div>}
          {products.length > 1 && <div className="hero-slide-controls" aria-label="Điều khiển trình chiếu">
            {products.map((product, slideIndex) => <button className="hero-slide-dot" type="button" key={product.id}
              aria-label={'Xem ' + product.name} aria-pressed={index === slideIndex} onClick={() => setActiveSlide(slideIndex)}><span /></button>)}
            <button className="hero-slide-pause" type="button" aria-label={paused ? 'Tiếp tục tự chuyển slide' : 'Tạm dừng tự chuyển slide'}
              aria-pressed={paused} onClick={() => setPaused(!paused)}><span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span></button>
          </div>}
        </div>
      </div>
    </section>
  );
}
