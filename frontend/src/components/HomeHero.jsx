import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '../config/storefront.js';
import iphone from '../assets/hero/iPhone-18-Pro-Deep-Red-Feature.jpg';
import macbook from '../assets/hero/MacBook-Pro-M2-rumors.jpg';
import galaxy from '../assets/hero/galaxy-z-fold-8-rednder-teaser.jpg';
import './home-hero.css';

const slides = [
  { image: iphone, alt: 'Điện thoại iPhone màu đỏ' },
  { image: macbook, alt: 'Laptop MacBook Pro' },
  { image: galaxy, alt: 'Điện thoại Samsung Galaxy màn hình gập' },
];

export default function HomeHero() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((index) => (index + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="home-hero" aria-labelledby="home-hero-title" aria-roledescription="trình chiếu">
      <div className="home-hero-images" aria-live="off">
        {slides.map((slide, index) => (
          <div className={`home-hero-slide${active === index ? ' is-active' : ''}`} key={slide.image}
            aria-hidden={active !== index} role="group" aria-roledescription="trang chiếu" aria-label={`${index + 1} / ${slides.length}`}>
            <img className="home-hero-image" src={slide.image} alt={slide.alt} fetchPriority={index === 0 ? 'high' : 'auto'} />
          </div>
        ))}
      </div>
      <div className="home-hero-shade" aria-hidden="true" />
      <div className="home-hero-content">
        <div className="home-hero-copy">
          <h1 id="home-hero-title">SĂN DEAL CÔNG NGHỆ,{' '}<br />GIÁ SỐC ĐẾN <span>50%</span></h1>
          <p className="home-hero-description">Laptop, điện thoại và phụ kiện cho học tập, làm việc và giải trí.</p>
          <Link className="home-hero-cta" to={paths.products}>Mua sắm ngay <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
  );
}
