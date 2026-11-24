import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StoreIcon from './StoreIcon.jsx';
import { advertisementGroups } from '../data/advertisementSlides.js';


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
    <div ref={regionRef} className={`
advertisement-carousel
  override:relative override:min-w-0 override:[overflow:hidden] override:[isolation:isolate] override:[border-radius:14px] override:[border:1px_solid_#e8e7e3]
  override:[background:#f5f5f5]
`} role="region" aria-roledescription="băng chuyền" aria-label={label}
      data-carousel={id} data-current-slide={current} data-autoplay={!(paused || hovered || focused || !visible || !pageVisible || reducedMotion)}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="advertisement-slides override:relative override:[aspect-ratio:3_/_1]">
        {slides.map((slide, index) => <Link key={slide.src} className={(`advertisement-slide${index === current ? ' is-active' : ''}` || '') + " override:pointer-events-none override:absolute override:top-0 override:right-0 override:bottom-0 override:left-0 override:block override:opacity-[0] override:[transition:opacity_550ms_ease] override:[&.is-active]:pointer-events-auto override:[&.is-active]:z-[1] override:[&.is-active]:opacity-[1] override:[&_img]:block override:[&_img]:h-full override:[&_img]:w-full override:[&_img]:object-contain override:[&:focus-visible]:[outline:3px_solid_white] override:[&:focus-visible]:[outline-offset:-5px] override:motion-reduce:[transition:none]"}
          to={slide.to} tabIndex={index === current ? 0 : -1} aria-hidden={index !== current} inert={index !== current}
          style={{ background: slide.background ?? '#f5f5f5' }}>
          <img src={slide.src} alt={slide.alt} width={slide.width ?? 672} height={slide.height ?? 224} loading="lazy" decoding="async" />
        </Link>)}
      </div>
      <button type="button" className={`
advertisement-arrow advertisement-prev
  override:absolute override:top-[50%] override:z-[2] override:grid override:h-[40px] override:w-[40px] override:place-items-center override:pointer-events-none
  override:[transform:translateY(-50%)] override:text-[color:#262626] override:opacity-[0] override:[box-shadow:0_2px_12px_#0002]
  override:[transition:opacity_180ms,_background_180ms] override:left-[10px] override:[border-radius:50%] override:[border:1px_solid_#ffffffb3]
  override:[background:#fffffff0] override:[.advertisement-carousel:hover_&]:pointer-events-auto override:[.advertisement-carousel:hover_&]:opacity-[1]
  override:[.advertisement-carousel:focus-within_&]:pointer-events-auto override:[.advertisement-carousel:focus-within_&]:opacity-[1] override:[&:hover]:[background:white]
  override:touch:pointer-events-auto override:touch:h-[34px] override:touch:w-[34px] override:touch:opacity-[1] override:motion-reduce:[transition:none]
`} aria-label={`Ảnh trước: ${label}`} onClick={() => move(-1)}><StoreIcon name="arrow" size={20} /></button>
      <button type="button" className={`
advertisement-arrow advertisement-next
  override:absolute override:top-[50%] override:z-[2] override:grid override:h-[40px] override:w-[40px] override:place-items-center override:pointer-events-none
  override:[transform:translateY(-50%)] override:text-[color:#262626] override:opacity-[0] override:[box-shadow:0_2px_12px_#0002]
  override:[transition:opacity_180ms,_background_180ms] override:right-[10px] override:[border-radius:50%] override:[border:1px_solid_#ffffffb3]
  override:[background:#fffffff0] override:[.advertisement-carousel:hover_&]:pointer-events-auto override:[.advertisement-carousel:hover_&]:opacity-[1]
  override:[.advertisement-carousel:focus-within_&]:pointer-events-auto override:[.advertisement-carousel:focus-within_&]:opacity-[1] override:[&:hover]:[background:white]
  override:touch:pointer-events-auto override:touch:h-[34px] override:touch:w-[34px] override:touch:opacity-[1] override:motion-reduce:[transition:none]
`} aria-label={`Ảnh tiếp theo: ${label}`} onClick={() => move(1)}><StoreIcon name="arrow" size={20} /></button>
      <div className={`
advertisement-dots
  override:absolute override:bottom-[5px] override:left-[50%] override:z-[2] override:flex override:[transform:translateX(-50%)] override:[padding:0_5px_0_5px]
  override:[border-radius:999px] override:[gap:2px] override:[background:#17171766] override:[&_button]:grid override:[&_button]:h-[24px] override:[&_button]:w-[22px]
  override:[&_button]:place-items-center override:[&_button]:[border-radius:50%] override:[&_span]:h-[6px] override:[&_span]:w-[6px]
  override:[&_span]:[transition:width_180ms,_background_180ms] override:[&_span]:[border-radius:999px] override:[&_span]:[background:#ffffff80]
  override:[&_[aria-pressed=true]_span]:w-[14px] override:[&_[aria-pressed=true]_span]:[background:white] override:motion-reduce:[&_span]:[transition:none]
`} role="group" aria-label="Chọn ảnh quảng cáo">
        {slides.map((slide, index) => <button key={slide.src} type="button" aria-label={`Xem ảnh ${index + 1}: ${slide.alt}`}
          aria-pressed={current === index} onClick={() => setCurrent(index)}><span /></button>)}
      </div>
      <button type="button" className={`
advertisement-pause
  override:absolute override:right-[8px] override:bottom-[5px] override:z-[2] override:grid override:h-[26px] override:w-[28px] override:place-items-center
  override:text-[length:12px] override:text-[color:white] override:[border-radius:6px] override:[background:#17171799]
`} aria-label={`${paused ? 'Tiếp tục' : 'Tạm dừng'} trình chiếu: ${label}`}
        aria-pressed={paused} onClick={() => setPaused((value) => !value)}><span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span></button>
      <p className="sr-only" aria-live={focused || paused ? 'polite' : 'off'} aria-atomic="true">Ảnh {current + 1} / {slides.length}</p>
    </div>
  );
}

export default function AdvertisementBanners() {
  return (
    <section className={`
home-advertisements advertisement-banners
  component:mt-[48px] component:max-767:mt-[36px] override:mt-[40px] override:grid override:grid-cols-[repeat(2,_minmax(0,_1fr))] override:[gap:20px]
  override:max-1023:mt-[28px] override:max-1023:grid-cols-[minmax(0,_1fr)] override:max-1023:[gap:16px]
`} aria-labelledby="advertisements-title">
      <h2 id="advertisements-title" className="sr-only">Ưu đãi công nghệ nổi bật</h2>
      {advertisementGroups.map((group) => <AdvertisementCarousel key={group.id} {...group} />)}
    </section>
  );
}
