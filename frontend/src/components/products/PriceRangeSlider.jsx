import { useRef } from 'react';

const formatPrice = (price) => `${Number(price).toLocaleString('vi-VN')} ₫`;

export default function PriceRangeSlider({ value, maximum, onChange, id, minInputRef, error }) {
  const dragging = useRef(null);
  const min = Math.max(0, Math.min(Number(value.minPrice) || 0, maximum));
  const max = value.maxPrice === '' ? maximum : Math.max(min, Math.min(Number(value.maxPrice) || 0, maximum));

  function move(bound, price) {
    if (bound === 'minPrice') onChange({ minPrice: String(Math.max(0, Math.min(price, max))) });
    else {
      const next = Math.min(maximum, Math.max(price, min));
      onChange({ maxPrice: next === maximum ? '' : String(next) });
    }
  }

  function handleKey(event, bound) {
    const current = bound === 'minPrice' ? min : max;
    const keys = { ArrowLeft: current - 100000, ArrowDown: current - 100000, ArrowRight: current + 100000, ArrowUp: current + 100000,
      PageDown: current - 1000000, PageUp: current + 1000000, Home: 0, End: maximum };
    if (!(event.key in keys)) return;
    event.preventDefault();
    move(bound, keys[event.key]);
  }

  function pointerPrice(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left - 12) / (rect.width - 24)));
    return Math.round(ratio * maximum / 100000) * 100000;
  }

  function handleRailPointer(event) {
    if (event.button !== 0) return;
    event.preventDefault();
    const price = pointerPrice(event);
    const bound = event.target.tagName === 'INPUT' ? event.target.name
      : Math.abs(price - min) < Math.abs(price - max) ? 'minPrice' : 'maxPrice';
    dragging.current = { bound, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
    move(bound, price);
    event.currentTarget.querySelector(`[name=${bound}]`)?.focus();
  }

  function stopDragging(event) {
    dragging.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return (
    <div className="product-price-slider">
      <div className="flex items-center justify-between gap-4">
        <div><label htmlFor={`${id}-minPrice`} className="mb-1 block text-xs text-neutral-500">Giá thấp nhất</label><output htmlFor={`${id}-minPrice`} className="text-base font-semibold text-neutral-900">{formatPrice(min)}</output></div>
        <div className="text-right"><label htmlFor={`${id}-maxPrice`} className="mb-1 block text-xs text-neutral-500">Giá cao nhất</label><output htmlFor={`${id}-maxPrice`} className="text-base font-semibold text-neutral-900">{value.maxPrice === '' ? 'Không giới hạn' : formatPrice(max)}</output></div>
      </div>
      <div className={`
product-price-range
  override:relative override:mt-[12px] override:h-[44px] override:[cursor:pointer] override:[touch-action:none] override:[&_input[type=range]]:pointer-events-none
  override:[&_input[type=range]]:absolute override:[&_input[type=range]]:top-0 override:[&_input[type=range]]:right-0 override:[&_input[type=range]]:bottom-0
  override:[&_input[type=range]]:left-0 override:[&_input[type=range]]:h-[44px] override:[&_input[type=range]]:w-full override:[&_input[type=range]]:[appearance:none]
  override:[&_input[type=range]]:[outline:none] override:[&_input[type=range]]:[-webkit-appearance:none] override:[&_input[type=range]]:[margin:0px]
  override:[&_input[type=range]]:[background:transparent] override:[&_input[type=range]::-webkit-slider-runnable-track]:h-[6px]
  override:[&_input[type=range]::-webkit-slider-runnable-track]:[background:transparent] override:[&_input[type=range]::-moz-range-track]:h-[6px]
  override:[&_input[type=range]::-moz-range-track]:[background:transparent] override:[&_input[type=range]::-webkit-slider-thumb]:mt-[-9px]
  override:[&_input[type=range]::-webkit-slider-thumb]:h-[24px] override:[&_input[type=range]::-webkit-slider-thumb]:w-[24px]
  override:[&_input[type=range]::-webkit-slider-thumb]:[appearance:none] override:[&_input[type=range]::-webkit-slider-thumb]:[-webkit-appearance:none]
  override:[&_input[type=range]::-webkit-slider-thumb]:pointer-events-auto override:[&_input[type=range]::-webkit-slider-thumb]:[cursor:grab]
  override:[&_input[type=range]::-webkit-slider-thumb]:[touch-action:none] override:[&_input[type=range]::-webkit-slider-thumb]:[box-shadow:0_2px_6px_#1717171a]
  override:[&_input[type=range]::-webkit-slider-thumb]:[border-radius:50%] override:[&_input[type=range]::-webkit-slider-thumb]:[border:2px_solid_#dc2626]
  override:[&_input[type=range]::-webkit-slider-thumb]:[background:white] override:[&_input[type=range]::-moz-range-thumb]:h-[20px]
  override:[&_input[type=range]::-moz-range-thumb]:w-[20px] override:[&_input[type=range]::-moz-range-thumb]:pointer-events-auto
  override:[&_input[type=range]::-moz-range-thumb]:[cursor:grab] override:[&_input[type=range]::-moz-range-thumb]:[touch-action:none]
  override:[&_input[type=range]::-moz-range-thumb]:[box-shadow:0_2px_6px_#1717171a] override:[&_input[type=range]::-moz-range-thumb]:[border-radius:50%]
  override:[&_input[type=range]::-moz-range-thumb]:[border:2px_solid_#dc2626] override:[&_input[type=range]::-moz-range-thumb]:[background:white]
  override:[&_input[type=range]:focus-visible]:z-[2] override:[&_input[type=range]:focus-visible]:[outline:none]
  override:[&_input[type=range]:focus-visible::-webkit-slider-thumb]:[outline:4px_solid_#fecaca]
  override:[&_input[type=range]:focus-visible::-webkit-slider-thumb]:[outline-offset:2px]
  override:[&_input[type=range]:focus-visible::-moz-range-thumb]:[outline:4px_solid_#fecaca]
  override:[&_input[type=range]:focus-visible::-moz-range-thumb]:[outline-offset:2px] override:[&_input[type=range]:active::-webkit-slider-thumb]:[cursor:grabbing]
`} onPointerDown={handleRailPointer}
        onPointerMove={(event) => { if (dragging.current?.pointerId === event.pointerId) move(dragging.current.bound, pointerPrice(event)); }}
        onPointerUp={stopDragging} onPointerCancel={stopDragging}
        style={{ '--range-start': `${min / maximum * 100}%`, '--range-end': `${max / maximum * 100}%` }}>
        <div className={`
product-price-rail
  override:absolute override:top-[19px] override:right-[12px] override:bottom-[19px] override:left-[12px] override:h-[6px] override:[border-radius:999px]
  override:[background:#e5e5e5] override:[&_span]:absolute override:[&_span]:left-[var(--range-start)] override:[&_span]:right-[calc(100%_-_var(--range-end))]
  override:[&_span]:h-full override:[&_span]:[border-radius:inherit] override:[&_span]:[background:#dc2626]
`} aria-hidden="true"><span /></div>
        {[['minPrice', min, 'Giá thấp nhất'], ['maxPrice', max, 'Giá cao nhất']].map(([bound, price, label]) => (
          <input key={bound} ref={bound === 'minPrice' ? minInputRef : undefined} type="range" id={`${id}-${bound}`} name={bound}
            style={{ zIndex: bound === 'minPrice' && min === maximum ? 1 : undefined }}
            min="0" max={maximum} step="1" value={price} aria-label={label}
            aria-valuemin={bound === 'maxPrice' ? min : 0} aria-valuemax={bound === 'minPrice' ? max : maximum}
            aria-valuetext={bound === 'maxPrice' && value.maxPrice === '' ? 'Không giới hạn' : formatPrice(price)}
            aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-price-error` : `${id}-slider-hint`}
            onChange={(event) => move(bound, Math.round(Number(event.target.value) / 100000) * 100000)}
            onKeyDown={(event) => handleKey(event, bound)} />
        ))}
      </div>
      <div className="flex justify-between text-[11px] text-neutral-400" aria-hidden="true"><span>0 ₫</span><span>{formatPrice(maximum)}+</span></div>
      <p id={`${id}-slider-hint`} className="mt-3 text-xs leading-5 text-neutral-500">Kéo hai đầu để chọn khoảng giá. Đưa đầu phải về cuối để không giới hạn giá.</p>
    </div>
  );
}
