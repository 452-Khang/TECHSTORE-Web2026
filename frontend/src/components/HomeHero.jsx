import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { homeCategoryPath } from '../data/homeCatalog.js';
import laptop from '../assets/hero/laptop.jpg';
import phone from '../assets/hero/phone.jpg';
import headphones from '../assets/hero/headphones.jpg';
import './home-hero.css';

const slides = [
  { image: laptop, alt: 'Laptop trên bàn làm việc', label: 'LÀM VIỆC & SÁNG TẠO', title: 'Mở lối sáng tạo,\nbứt phá mỗi ngày', description: 'Khám phá laptop dành cho học tập, làm việc và những ý tưởng mới.', category: 'laptop', action: 'Khám phá laptop' },
  { image: phone, alt: 'Điện thoại thông minh', label: 'KẾT NỐI MỌI KHOẢNH KHẮC', title: 'Thế giới trong\ntầm tay bạn', description: 'Tìm chiếc điện thoại đồng hành cùng phong cách sống của bạn.', category: 'dien-thoai', action: 'Khám phá điện thoại' },
  { image: headphones, alt: 'Tai nghe không dây trên nền vàng', label: 'TRỌN VẸN TRẢI NGHIỆM', title: 'Thêm cảm hứng\ncho mỗi ngày', description: 'Tai nghe, phụ kiện và thiết bị công nghệ cho góc riêng của bạn.', category: 'san-pham-khac', action: 'Khám phá sản phẩm khác' },
];

export default function HomeHero() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!playing || hovered || focused) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((index) => (index + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [playing, hovered, focused, active]);

  return (
    <section className="home-hero" aria-label="Khám phá công nghệ cùng TECHSTORE" aria-roledescription="trình chiếu"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)} onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}>
      {slides.map((slide, index) => (
        <div className="home-hero-slide" key={slide.category} hidden={active !== index}
          role="group" aria-roledescription="trang chiếu" aria-label={`${index + 1} / ${slides.length}`}>
          <img className="home-hero-image" src={slide.image} alt={slide.alt} fetchPriority={index === 0 ? 'high' : 'auto'} />
          <div className="home-hero-shade" />
          <div className="home-hero-copy">
            <p className="home-hero-label">{slide.label}</p>
            <h1>{slide.title}</h1>
            <p className="home-hero-description">{slide.description}</p>
            <Link className="home-hero-cta" to={homeCategoryPath(slide.category)}>{slide.action} <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      ))}
      <div className="home-hero-controls">
        <div className="home-hero-dots" aria-label="Chọn trang chiếu">
          {slides.map((slide, index) => (
            <button key={slide.category} type="button" aria-label={`Xem ảnh ${index + 1}: ${slide.action}`}
              aria-current={active === index ? 'true' : undefined} onClick={() => setActive(index)}><span /></button>
          ))}
        </div>
        <div className="home-hero-arrows">
          <button type="button" aria-label={playing ? 'Dừng tự chuyển ảnh' : 'Bật tự chuyển ảnh'} onClick={() => setPlaying(!playing)}>{playing ? 'Ⅱ' : '▶'}</button>
          <span className="home-hero-counter">0{active + 1} / 0{slides.length}</span>
          <button type="button" aria-label="Ảnh trước" onClick={() => setActive((active + slides.length - 1) % slides.length)}>←</button>
          <button type="button" aria-label="Ảnh tiếp theo" onClick={() => setActive((active + 1) % slides.length)}>→</button>
        </div>
      </div>
    </section>
  );
}
