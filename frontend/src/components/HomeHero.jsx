import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '../config/storefront.js';
import { formatDiscountPercent } from '../services/productPresentation.js';
import StoreIcon from './StoreIcon.jsx';
import phoneHero from '../assets/category/dienthoai.png';
import laptopHero from '../assets/category/latop.png';
import headphonesHero from '../assets/category/tainghe.png';
import HeroMarqueeBackground from './HeroMarqueeBackground.jsx';
import './home-hero.css';

const slides = [
  { image: phoneHero, alt: 'Điện thoại' },
  { image: laptopHero, alt: 'Laptop' },
  { image: headphonesHero, alt: 'Tai nghe' },
];

export default function HomeHero({ products = [], maximumDiscountPercent = null }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const index = activeSlide % slides.length;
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
    if (paused || hovered || focused || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused, hovered, focused, reducedMotion]);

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
            {slides.map((slide, slideIndex) =>
              <div className={'home-hero-slide is-photo' + (slideIndex === index ? ' is-active' : '')}
                key={slide.image} aria-hidden={slideIndex !== index} role="group" aria-roledescription="trang chiếu"
                aria-label={slide.alt}>
                <img className="home-hero-image" src={slide.image} alt={slide.alt} width="1080" height="1350"
                  fetchPriority={slideIndex === 0 ? 'high' : 'low'} decoding="async" />
              </div>)}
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
          <div className="hero-slide-controls" aria-label="Điều khiển trình chiếu">
            <button className="hero-slide-pause" type="button" aria-label={paused ? 'Tiếp tục tự chuyển slide' : 'Tạm dừng tự chuyển slide'}
              aria-pressed={paused} onClick={() => setPaused(!paused)}><span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span></button>
          </div>
        </div>
      </div>
    </section>
  );
}
