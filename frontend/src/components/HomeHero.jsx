import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '../config/storefront.js';
import phone from '../assets/category/dienthoai.png';
import laptop from '../assets/category/latop.png';
import headphones from '../assets/category/tainghe.png';
import StoreIcon from './StoreIcon.jsx';
import HeroMarqueeBackground from './HeroMarqueeBackground.jsx';
import './home-hero.css';

const slides = [
  { image: phone, alt: 'Điện thoại Samsung Galaxy Ultra cùng bút S Pen' },
  { image: laptop, alt: 'Laptop gaming hiệu năng cao' },
  { image: headphones, alt: 'Tai nghe không dây cùng hộp sạc' },
];

export default function HomeHero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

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
          <h1 id="home-hero-title">SĂN DEAL{' '}<br />CÔNG NGHỆ,{' '}<br /><span className="hero-title-lead">GIÁ SỐC ĐẾN </span><span className="hero-discount">50%</span></h1>
          <p className="home-hero-description">Laptop, điện thoại và phụ kiện cho học tập, làm việc và giải trí.</p>
          <div className="home-hero-actions">
            <Link className="home-hero-cta" to={paths.products}>Mua sắm ngay <StoreIcon name="arrow" size={18} /></Link>
          </div>
        </div>
        <div className="home-hero-visual">
          <div className="hero-product-halo" aria-hidden="true" />
          <div className="home-hero-images" aria-live={paused || focused ? 'polite' : 'off'}>
            {slides.map((slide, index) => <div className={`home-hero-slide${index === activeSlide ? ' is-active' : ''}${slide.photo ? ' is-photo' : ''}`}
              key={slide.image} aria-hidden={index !== activeSlide} role="group" aria-roledescription="trang chiếu" aria-label={`${index + 1} / ${slides.length}`}>
              <img className="home-hero-image" src={slide.image} alt={slide.alt} width="1080" height="1350" fetchPriority={index === 0 ? 'high' : 'low'} decoding="async" />
            </div>)}
          </div>
          <div className="hero-badge-position hero-sale-position">
            <div className="hero-floating-badge hero-sale-badge"><span>Ưu đãi đến</span><strong>-50%</strong></div>
          </div>
          <div className="hero-badge-position hero-new-position">
            <div className="hero-floating-badge hero-new-badge"><span aria-hidden="true" />Mới</div>
          </div>
          <div className="hero-badge-position hero-warranty-position">
            <div className="hero-floating-badge hero-warranty-badge"><StoreIcon name="shield" size={24} /><span>Bảo hành<strong>12 tháng</strong></span></div>
          </div>
          <div className="hero-slide-controls" aria-label="Điều khiển trình chiếu">
            {slides.map((slide, index) => <button className="hero-slide-dot" type="button" key={slide.image} aria-label={`Xem ${slide.alt}`}
              aria-pressed={activeSlide === index} onClick={() => setActiveSlide(index)}><span /></button>)}
            <button className="hero-slide-pause" type="button" aria-label={paused ? 'Tiếp tục tự chuyển slide' : 'Tạm dừng tự chuyển slide'} aria-pressed={paused} onClick={() => setPaused(!paused)}>
              <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
