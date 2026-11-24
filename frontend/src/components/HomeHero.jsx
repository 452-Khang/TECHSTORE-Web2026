import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '../config/storefront.js';
import { formatDiscountPercent } from '../services/productPresentation.js';
import StoreIcon from './StoreIcon.jsx';
import phoneHero from '../assets/category/dienthoai.png';
import laptopHero from '../assets/category/latop.png';
import headphonesHero from '../assets/category/tainghe.png';
import HeroMarqueeBackground from './HeroMarqueeBackground.jsx';


const slides = [
  { image: phoneHero, alt: 'Điện thoại' },
  { image: laptopHero, alt: 'Laptop' },
  { image: headphonesHero, alt: 'Tai nghe' },
];

export default function HomeHero({ maximumDiscountPercent = null }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const index = activeSlide % slides.length;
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
    <section className={`
home-hero
  component:[--hero-ink:#111827] component:[--hero-muted:#6b7280] component:[--hero-yellow:#ffd43b] component:[--hero-blue:#2563eb] component:[--hero-sale:#ff4d4f]
  component:[--hero-radius:16px] component:relative component:[isolation:isolate] component:w-full component:[overflow:hidden] component:text-[color:var(--hero-ink)]
  component:bg-[color:transparent] component:[background-image:linear-gradient(110deg,_#fff7d6_0%,_#fffdf4_45%,_#fff_80%)] component:[background-position:0%_0%]
  component:[background-size:auto] component:[background-repeat:repeat] component:[background-origin:padding-box] component:[background-clip:border-box]
  component:[background-attachment:scroll] component:[&_:focus-visible]:[outline:3px_solid_var(--hero-blue)] component:[&_:focus-visible]:[outline-offset:4px]
  component:motion-reduce:[&_*]:[animation-name:none]! component:motion-reduce:[&_*]:[animation-duration:0s]! component:motion-reduce:[&_*]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*]:[animation-delay:0s]! component:motion-reduce:[&_*]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*]:[animation-direction:normal]! component:motion-reduce:[&_*]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*]:[animation-play-state:running]! component:motion-reduce:[&_*]:[transition:none]! component:motion-reduce:[&_*::after]:[animation-name:none]!
  component:motion-reduce:[&_*::after]:[animation-duration:0s]! component:motion-reduce:[&_*::after]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*::after]:[animation-delay:0s]! component:motion-reduce:[&_*::after]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*::after]:[animation-direction:normal]! component:motion-reduce:[&_*::after]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*::after]:[animation-play-state:running]! component:motion-reduce:[&_*::after]:[transition:none]!
`} aria-labelledby="home-hero-title" aria-roledescription="trình chiếu"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className={`
home-hero-blob hero-blob-yellow
  component:pointer-events-none component:absolute component:z-[0] component:[filter:blur(28px)] component:top-[-180px] component:left-[-150px] component:h-[450px]
  component:w-[450px] component:[border-radius:50%] component:[background:#ffd43b20]
`} aria-hidden="true" />
      <div className={`
home-hero-blob hero-blob-blue
  component:pointer-events-none component:absolute component:z-[0] component:[filter:blur(28px)] component:top-[70px] component:right-[-70px] component:h-[440px]
  component:w-[440px] component:[border-radius:58%_42%_62%_38%] component:[background:#2563eb0e]
`} aria-hidden="true" />
      <HeroMarqueeBackground paused={paused} />
      <div className={`
home-hero-content
  component:relative component:z-[1] component:ml-auto component:mr-auto component:grid component:min-h-[610px] component:w-[calc(100%_-_96px)] component:max-w-[1144px]
  component:grid-cols-[1.05fr_1fr] component:items-center component:pt-[58px] component:pb-[58px] component:[gap:36px] component:max-1023:w-[calc(100%_-_64px)]
  component:max-1023:min-h-[540px] component:max-1023:pt-[44px] component:max-1023:pb-[44px] component:max-1023:[gap:24px] component:max-767:w-[calc(100%_-_40px)]
  component:max-767:min-h-0 component:max-767:grid-cols-[minmax(0,_1fr)] component:max-767:pt-[38px] component:max-767:pb-[44px] component:max-767:[gap:30px]
`}>
        <div className={`
home-hero-copy
  component:relative component:z-[2] component:min-w-0 component:[animation-name:hero-enter] component:[animation-duration:.65s] component:[animation-timing-function:ease]
  component:[animation-delay:0s] component:[animation-iteration-count:1] component:[animation-direction:normal] component:[animation-fill-mode:both]
  component:[animation-play-state:running] component:[&_h1]:text-[length:clamp(40px,_4.5vw,_62px)] component:[&_h1]:text-[color:var(--hero-ink)]
  component:[&_h1]:[line-height:1.1] component:[&_h1]:[font-weight:800] component:[&_h1]:[--tw-tracking:-2.4px] component:[&_h1]:tracking-[-2.4px]
  component:max-1023:[&_h1]:text-[length:clamp(36px,_4.6vw,_48px)] component:max-1023:[&_h1]:[--tw-tracking:-1.8px] component:max-1023:[&_h1]:tracking-[-1.8px]
  component:max-767:[&_h1]:text-[length:clamp(38px,_9vw,_56px)] component:max-767:[&_h1]:[line-height:1.12] component:max-767:[&_h1]:[--tw-tracking:-1.8px]
  component:max-767:[&_h1]:tracking-[-1.8px] component:max-359:[&_h1]:text-[length:36px]
`}>
          <h1 id="home-hero-title">{promotion
            ? <>SĂN DEAL<br />CÔNG NGHỆ,<br /><span className="hero-title-lead component:text-[length:.68em] component:[--tw-tracking:-1.5px] component:tracking-[-1.5px] component:max-767:[--tw-tracking:-1px] component:max-767:tracking-[-1px]">GIẢM ĐẾN </span><span className={`
hero-discount
  component:relative component:inline-block component:bg-[color:transparent] component:[background-image:linear-gradient(120deg,_#ff914d,_var(--hero-sale))]
  component:[background-position:0%_0%] component:[background-size:auto] component:[background-repeat:repeat] component:[background-origin:padding-box]
  component:[background-clip:text] component:[background-attachment:scroll] component:text-[length:1.2em] component:[--tw-tracking:-3px] component:tracking-[-3px]
  component:text-[color:transparent] component:[-webkit-background-clip:text] component:[&::after]:absolute component:[&::after]:right-[-3%]
  component:[&::after]:bottom-[-4px] component:[&::after]:left-[2%] component:[&::after]:h-[8px] component:[&::after]:[transform:rotate(-4deg)]
  component:[&::after]:[content:''] component:[&::after]:bg-[color:transparent] component:[&::after]:[background-image:linear-gradient(90deg,_#ff914d,_var(--hero-sale))]
  component:[&::after]:[background-position:0%_0%] component:[&::after]:[background-size:auto] component:[&::after]:[background-repeat:repeat]
  component:[&::after]:[background-origin:padding-box] component:[&::after]:[background-clip:border-box] component:[&::after]:[background-attachment:scroll]
  component:[&::after]:[clip-path:polygon(0_35%,_7%_5%,_91%_0,_100%_45%,_96%_83%,_10%_100%)] component:[&::after]:[border-radius:50%]
`}>{promotion}</span></>
            : <>KHÁM PHÁ<br />CÔNG NGHỆ<br /><span className="hero-title-lead component:text-[length:.68em] component:[--tw-tracking:-1.5px] component:tracking-[-1.5px] component:max-767:[--tw-tracking:-1px] component:max-767:tracking-[-1px]">CHO MỌI NGÀY</span></>}</h1>
          <p className={`
home-hero-description
  component:mt-[26px] component:max-w-[380px] component:text-[length:14px] component:text-[color:var(--hero-muted)] component:[line-height:26px] component:max-767:mt-[24px]
  component:max-767:text-[length:13px] component:max-767:[line-height:24px]
`}>Tìm sản phẩm phù hợp cho học tập, làm việc và giải trí tại TECHSTORE.</p>
          <div className="home-hero-actions component:mt-[28px] component:flex component:flex-wrap component:[gap:12px] component:max-767:mt-[24px] component:max-767:[gap:10px]">
            <Link className={`
home-hero-cta
  component:inline-flex component:min-h-[48px] component:items-center component:justify-center component:text-[length:12px] component:text-[color:var(--hero-ink)]
  component:[line-height:22px] component:[font-weight:700] component:[transition:background_.3s,_color_.3s,_transform_.3s,_box-shadow_.3s]
  component:[padding:12px_22px_12px_22px] component:[border-radius:var(--hero-radius)] component:[border:1px_solid_var(--hero-yellow)] component:[gap:18px]
  component:[background:var(--hero-yellow)] component:[&:hover]:[transform:scale(1.04)] component:[&:hover]:[box-shadow:0_4px_10px_#ffd43b30,_0_12px_26px_#ffd43b50]
  component:max-1023:pl-[16px] component:max-1023:pr-[16px] component:max-1023:text-[length:11px] component:max-1023:[gap:10px] component:max-767:min-h-[46px]
  component:max-767:pl-[15px] component:max-767:pr-[15px] component:max-767:text-[length:11px] component:max-767:[gap:10px] component:max-359:flex-[1]
  component:max-359:pl-[10px] component:max-359:pr-[10px] component:max-359:text-[length:10px] component:max-359:[gap:6px]
`} to={promotion ? paths.products + '?sort=discount-desc' : paths.products}>
              {promotion ? 'Khám phá ưu đãi' : 'Mua sắm ngay'} <StoreIcon name="arrow" size={18} />
            </Link>
          </div>
        </div>
        <div className={`
home-hero-visual
  component:relative component:h-[470px] component:min-w-0 component:max-1023:h-[380px] component:max-767:ml-auto component:max-767:mr-auto component:max-767:h-[340px]
  component:max-767:w-full component:max-767:max-w-[420px] component:max-359:h-[300px]
`}>
          <div className={`
hero-product-halo
  component:absolute component:top-[8%] component:right-[-3%] component:bottom-[4%] component:left-[-3%] component:[transform:rotate(-15deg)]
  component:bg-[color:transparent] component:[background-image:radial-gradient(ellipse_at_40%_50%,_#ffd43b2b,_#2563eb08_65%,_transparent_72%)]
  component:[background-position:0%_0%] component:[background-size:auto] component:[background-repeat:repeat] component:[background-origin:padding-box]
  component:[background-clip:border-box] component:[background-attachment:scroll] component:[border-radius:50%] component:[border:1px_solid_#2563eb0b]
  component:[&::after]:absolute component:[&::after]:top-[9%] component:[&::after]:right-[9%] component:[&::after]:bottom-[9%] component:[&::after]:left-[9%]
  component:[&::after]:[content:''] component:[&::after]:[border-radius:50%] component:[&::after]:[border:1px_solid_#2563eb0a]
`} aria-hidden="true" />
          <div className="home-hero-images component:absolute component:top-0 component:right-0 component:bottom-0 component:left-0 component:z-[1]" aria-live={paused || focused ? 'polite' : 'off'}>
            {slides.map((slide, slideIndex) =>
              <div className={('home-hero-slide is-photo' + (slideIndex === index ? ' is-active' : '') || '') + " component:absolute component:top-0 component:right-0 component:bottom-0 component:left-0 component:opacity-[0] component:[transition:opacity_.7s_ease] component:[&.is-active]:opacity-[1] component:[&.is-photo]:[mix-blend-mode:multiply]"}
                key={slide.image} aria-hidden={slideIndex !== index} role="group" aria-roledescription="trang chiếu"
                aria-label={slide.alt}>
                <img className={`
home-hero-image
  component:relative component:z-[1] component:block component:h-full component:w-full component:[animation-name:hero-product-float] component:[animation-duration:6s]
  component:[animation-timing-function:ease-in-out] component:[animation-delay:0s] component:[animation-iteration-count:infinite] component:[animation-direction:normal]
  component:[animation-fill-mode:none] component:[animation-play-state:running] component:object-contain component:[filter:drop-shadow(0_18px_16px_#1721331f)]
  component:[padding:14px_42px_22px_42px] component:max-1023:pl-[24px] component:max-1023:pr-[24px] component:max-767:pl-[40px] component:max-767:pr-[40px]
  component:max-359:pl-[32px] component:max-359:pr-[32px]
`} src={slide.image} alt={slide.alt} width="1080" height="1350"
                  fetchPriority={slideIndex === 0 ? 'high' : 'low'} decoding="async" />
              </div>)}
          </div>
          <div className={`
hero-slide-controls
  component:absolute component:right-0 component:z-[3] component:bottom-[-22px] component:left-0 component:flex component:items-center component:justify-center
  component:[gap:2px] component:[&_button]:grid component:[&_button]:h-[32px] component:[&_button]:w-[32px] component:[&_button]:place-items-center
  component:[&_button]:text-[color:var(--hero-muted)] component:[&_button]:[border-radius:50%] component:[&_button:hover]:text-[color:var(--hero-blue)]
  component:[&_button:hover]:[background:#2563eb0c]
`} aria-label="Điều khiển trình chiếu">
            <button className="hero-slide-pause component:ml-[6px] component:text-[length:12px] component:[font-weight:700]" type="button" aria-label={paused ? 'Tiếp tục tự chuyển slide' : 'Tạm dừng tự chuyển slide'}
              aria-pressed={paused} onClick={() => setPaused(!paused)}><span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span></button>
          </div>
        </div>
      </div>
    </section>
  );
}
