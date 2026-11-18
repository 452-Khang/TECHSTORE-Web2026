import { useState } from 'react';
import apple from '../assets/logo/apple.png';
import samsung from '../assets/logo/samsung.png';
import asus from '../assets/logo/asus.png';
import lenovo from '../assets/logo/LENOVO.png';
import sony from '../assets/logo/SONY.png';
import logitech from '../assets/logo/LOGITECH.webp';
import './brand-marquee.css';

// Logos are presentation assets; the list of displayed brands comes from products in the database.
const logos = { apple, samsung, asus, lenovo, sony, logitech };

function BrandLogo({ name, copy }) {
  const [failed, setFailed] = useState(false);
  const key = name.toLowerCase();
  const image = logos[key];
  return image && !failed
    ? <img className={'brand-logo' + (key === 'logitech' ? ' brand-logo-logitech' : '')}
      src={image} alt={copy === 0 ? name : ''} width="144" height="56" loading="lazy" decoding="async" onError={() => setFailed(true)} />
    : <span className="brand-logo-text" title={name}>{name}</span>;
}

export default function BrandMarquee({ brands = [] }) {
  const [paused, setPaused] = useState(false);
  const isStatic = brands.length < 4;
  if (!brands.length) return null;
  return (
    <div className={'brand-marquee' + (paused ? ' is-paused' : '') + (isStatic ? ' is-static' : '')}>
      <div className="brand-marquee-viewport">
        <div className="brand-marquee-track">
          {(isStatic ? [0] : [0, 1]).map((copy) => <ul className="brand-marquee-group" key={copy}
            aria-hidden={copy === 1 ? 'true' : undefined} aria-label={copy === 0 ? 'Các thương hiệu nổi bật' : undefined}>
            {brands.map((name) => <li className="brand-logo-card" key={name}>
              <div className="brand-logo-window"><BrandLogo name={name} copy={copy} /></div>
            </li>)}
          </ul>)}
        </div>
      </div>
      {!isStatic && <button className="brand-marquee-control" type="button"
        aria-label={paused ? 'Tiếp tục chạy logo thương hiệu' : 'Tạm dừng chạy logo thương hiệu'} aria-pressed={paused}
        title={paused ? 'Tiếp tục' : 'Tạm dừng'} onClick={() => setPaused(!paused)}>
        <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
      </button>}
    </div>
  );
}
