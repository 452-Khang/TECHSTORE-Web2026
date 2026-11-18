import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StoreIcon from './StoreIcon.jsx';
import { advertisementGroups } from '../data/advertisementSlides.js';
import './advertisement-banners.css';

function AdvertisementCarousel({ id, label, slides, interval }) {
  const regionRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(motion.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateMotion();
    motion.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .15 });
    observer.observe(regionRef.current);
    return () => { observer.disconnect(); motion.removeEventListener('change', updateMotion); document.removeEventListener('visibilitychange', updateVisibility); };
  }, []);

  useEffect(() => {
    if (paused || hovered || focused || !visible || !pageVisible || reducedMotion || slides.length < 2) return;
    const timer = window.setInterval(() => setCurrent((index) => (index + 1) % slides.length), interval);
    return () => window.clearInterval(timer);
  }, [paused, hovered, focused, visible, pageVisible, reducedMotion, slides.length, interval]);

  function move(direction) { setCurrent((index) => (index + direction + slides.length) % slides.length); }

  return (
    <div ref={regionRef} className="advertisement-carousel" role="region" aria-roledescription="băng chuyền" aria-label={label}
      data-carousel={id} data-current-slide={current} data-autoplay={!(paused || hovered || focused || !visible || !pageVisible || reducedMotion)}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="advertisement-slides">
        {slides.map((slide, index) => <Link key={slide.src} className={`advertisement-slide${index === current ? ' is-active' : ''}`}
          to={slide.to} tabIndex={index === current ? 0 : -1} aria-hidden={index !== current} inert={index !== current}
          style={{ background: slide.background ?? '#f5f5f5' }}>
          <img src={slide.src} alt={slide.alt} width={slide.width ?? 672} height={slide.height ?? 224} loading="lazy" decoding="async" />
        </Link>)}
      </div>
      <button type="button" className="advertisement-arrow advertisement-prev" aria-label={`Ảnh trước: ${label}`} onClick={() => move(-1)}><StoreIcon name="arrow" size={20} /></button>
      <button type="button" className="advertisement-arrow advertisement-next" aria-label={`Ảnh tiếp theo: ${label}`} onClick={() => move(1)}><StoreIcon name="arrow" size={20} /></button>
      <div className="advertisement-dots" role="group" aria-label="Chọn ảnh quảng cáo">
        {slides.map((slide, index) => <button key={slide.src} type="button" aria-label={`Xem ảnh ${index + 1}: ${slide.alt}`}
          aria-pressed={current === index} onClick={() => setCurrent(index)}><span /></button>)}
      </div>
      <button type="button" className="advertisement-pause" aria-label={`${paused ? 'Tiếp tục' : 'Tạm dừng'} trình chiếu: ${label}`}
        aria-pressed={paused} onClick={() => setPaused((value) => !value)}><span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span></button>
      <p className="sr-only" aria-live={focused || paused ? 'polite' : 'off'} aria-atomic="true">Ảnh {current + 1} / {slides.length}</p>
    </div>
  );
}

export default function AdvertisementBanners() {
  return (
    <section className="home-advertisements advertisement-banners" aria-labelledby="advertisements-title">
      <h2 id="advertisements-title" className="sr-only">Ưu đãi công nghệ nổi bật</h2>
      {advertisementGroups.map((group) => <AdvertisementCarousel key={group.id} {...group} />)}
    </section>
  );
}
