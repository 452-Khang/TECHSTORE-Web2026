import { useState } from 'react';
import apple from '../assets/logo/apple.png';
import samsung from '../assets/logo/samsung.png';
import asus from '../assets/logo/asus.png';
import lenovo from '../assets/logo/LENOVO.png';
import sony from '../assets/logo/SONY.png';
import logitech from '../assets/logo/LOGITECH.webp';
import './brand-marquee.css';

const brands = [
  { name: 'Apple', image: apple },
  { name: 'Samsung', image: samsung },
  { name: 'ASUS', image: asus },
  { name: 'Lenovo', image: lenovo },
  { name: 'Sony', image: sony },
  { name: 'Logitech', image: logitech, className: 'brand-logo-logitech' },
];

export default function BrandMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <div className={`brand-marquee${paused ? ' is-paused' : ''}`}>
      <div className="brand-marquee-viewport">
        <div className="brand-marquee-track">
          {/* Two identical groups make the loop meet at exactly half the track. */}
          {[0, 1].map((copy) => <ul className="brand-marquee-group" key={copy} aria-hidden={copy === 1 ? 'true' : undefined} aria-label={copy === 0 ? 'Các thương hiệu nổi bật' : undefined}>
            {brands.map((brand) => <li className="brand-logo-card" key={brand.name}>
              <div className="brand-logo-window">
                <img className={`brand-logo${brand.className ? ` ${brand.className}` : ''}`} src={brand.image} alt={copy === 0 ? brand.name : ''} width="144" height="56" loading="lazy" decoding="async" />
              </div>
            </li>)}
          </ul>)}
        </div>
      </div>
      <button className="brand-marquee-control" type="button" aria-label={paused ? 'Tiếp tục chạy logo thương hiệu' : 'Tạm dừng chạy logo thương hiệu'} aria-pressed={paused}
        title={paused ? 'Tiếp tục' : 'Tạm dừng'} onClick={() => setPaused(!paused)}>
        <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
      </button>
    </div>
  );
}
