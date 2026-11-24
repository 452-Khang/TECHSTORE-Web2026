import { useState } from 'react';
import apple from '../assets/logo/apple.png';
import samsung from '../assets/logo/samsung.png';
import asus from '../assets/logo/asus.png';
import lenovo from '../assets/logo/LENOVO.png';
import sony from '../assets/logo/SONY.png';
import logitech from '../assets/logo/LOGITECH.webp';


const logos = { apple, samsung, asus, lenovo, sony, logitech };
const brands = ['Apple', 'Samsung', 'ASUS', 'Lenovo', 'Sony', 'Logitech'];

function BrandLogo({ name, copy }) {
  const [failed, setFailed] = useState(false);
  const key = name.toLowerCase();
  const image = logos[key];
  return image && !failed
    ? <img className={('brand-logo' + (key === 'logitech' ? ' brand-logo-logitech' : '') || '') + " component:block component:h-full component:w-full component:shrink-[0] component:object-contain component:[&.brand-logo-logitech]:h-[180px] component:[&.brand-logo-logitech]:w-[180px] component:[&.brand-logo-logitech]:max-w-none component:max-767:[&.brand-logo-logitech]:h-[144px] component:max-767:[&.brand-logo-logitech]:w-[144px]"}
      src={image} alt={copy === 0 ? name : ''} width="144" height="56" loading="lazy" decoding="async" onError={() => setFailed(true)} />
    : <span className={`
brand-logo-text
  component:block component:max-w-full component:[overflow:hidden] component:text-[length:18px] component:text-[color:#30302c] component:text-center
  component:[font-weight:800] component:text-ellipsis component:whitespace-nowrap
`} title={name}>{name}</span>;
}

export default function BrandMarquee() {
  const [paused, setPaused] = useState(false);
  const isStatic = brands.length < 4;
  if (!brands.length) return null;
  return (
    <div className={('brand-marquee' + (paused ? ' is-paused' : '') + (isStatic ? ' is-static' : '') || '') + " component:relative component:mt-[28px] component:pb-[32px] component:[&.is-static]:pb-0 component:max-767:mt-[20px] component:motion-reduce:pb-0"}>
      <div className={`
brand-marquee-viewport
  component:[overflow:hidden] component:[mask-image:linear-gradient(90deg,_transparent,_black_6%,_black_94%,_transparent)]
  component:[-webkit-mask-image:linear-gradient(90deg,_transparent,_black_6%,_black_94%,_transparent)] component:[border-top-width:1px] component:[border-top-style:solid]
  component:[border-top-color:#eeece7] component:[border-bottom-width:1px] component:[border-bottom-style:solid] component:[border-bottom-color:#eeece7]
  component:[background:white] component:motion-reduce:[mask-image:none] component:motion-reduce:[-webkit-mask-image:none]
`}>
        <div className={`
brand-marquee-track
  component:flex component:w-max component:[animation-name:brand-logo-scroll] component:[animation-duration:32s] component:[animation-timing-function:linear]
  component:[animation-delay:0s] component:[animation-iteration-count:infinite] component:[animation-direction:normal] component:[animation-fill-mode:none]
  component:[animation-play-state:running] component:[will-change:transform] component:[.brand-marquee.is-static_&]:w-full
  component:[.brand-marquee.is-static_&]:[animation-name:none] component:[.brand-marquee.is-static_&]:[animation-duration:0s]
  component:[.brand-marquee.is-static_&]:[animation-timing-function:ease] component:[.brand-marquee.is-static_&]:[animation-delay:0s]
  component:[.brand-marquee.is-static_&]:[animation-iteration-count:1] component:[.brand-marquee.is-static_&]:[animation-direction:normal]
  component:[.brand-marquee.is-static_&]:[animation-fill-mode:none] component:[.brand-marquee.is-static_&]:[animation-play-state:running]
  component:[.brand-marquee.is-static_&]:[will-change:auto] component:[.brand-marquee-viewport:hover_&]:[animation-play-state:paused]
  component:[.brand-marquee.is-paused_&]:[animation-play-state:paused] component:motion-reduce:w-full component:motion-reduce:[transform:none]
  component:motion-reduce:[animation-name:none] component:motion-reduce:[animation-duration:0s] component:motion-reduce:[animation-timing-function:ease]
  component:motion-reduce:[animation-delay:0s] component:motion-reduce:[animation-iteration-count:1] component:motion-reduce:[animation-direction:normal]
  component:motion-reduce:[animation-fill-mode:none] component:motion-reduce:[animation-play-state:running] component:motion-reduce:[will-change:auto]
`}>
          {(isStatic ? [0] : [0, 1]).map((copy) => <ul className={`
brand-marquee-group
  component:flex component:shrink-[0] component:items-center component:pr-[24px] component:[gap:24px] component:[.brand-marquee.is-static_&]:w-full
  component:[.brand-marquee.is-static_&]:flex-wrap component:[.brand-marquee.is-static_&]:justify-center component:[.brand-marquee.is-static_&]:[padding:0]
  component:max-767:pr-[16px] component:max-767:[gap:16px] component:motion-reduce:grid component:motion-reduce:w-full
  component:motion-reduce:grid-cols-[repeat(3,_minmax(0,_1fr))] component:motion-reduce:[padding:0] component:motion-reduce:[gap:16px]
  component:motion-reduce:[&[aria-hidden=true]]:hidden component:max-479-motion-reduce:grid-cols-[repeat(2,_minmax(0,_1fr))]
`} key={copy}
            aria-hidden={copy === 1 ? 'true' : undefined} aria-label={copy === 0 ? 'Các thương hiệu nổi bật' : undefined}>
            {brands.map((name) => <li className={`
brand-logo-card
  component:grid component:h-[110px] component:w-[180px] component:shrink-[0] component:place-items-center component:max-767:h-[90px] component:max-767:w-[140px]
  component:motion-reduce:w-full component:motion-reduce:min-w-0
`} key={name}>
              <div className={`
brand-logo-window
  component:flex component:h-[56px] component:w-[144px] component:items-center component:justify-center component:[overflow:hidden] component:max-767:h-[48px]
  component:max-767:w-[112px] component:motion-reduce:max-w-full
`}><BrandLogo name={name} copy={copy} /></div>
            </li>)}
          </ul>)}
        </div>
      </div>
      {!isStatic && <button className={`
brand-marquee-control
  component:absolute component:right-0 component:bottom-0 component:grid component:h-[28px] component:w-[28px] component:place-items-center component:text-[length:12px]
  component:text-[color:#6b7280] component:[transition:color_.3s,_border-color_.3s] component:[border-radius:50%] component:[border:1px_solid_#e8e7e2]
  component:[background:white] component:[&:hover]:text-[color:#2563eb] component:[&:hover]:[border-color:#2563eb] component:motion-reduce:hidden
`} type="button"
        aria-label={paused ? 'Tiếp tục chạy logo thương hiệu' : 'Tạm dừng chạy logo thương hiệu'} aria-pressed={paused}
        title={paused ? 'Tiếp tục' : 'Tạm dừng'} onClick={() => setPaused(!paused)}>
        <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
      </button>}
    </div>
  );
}
