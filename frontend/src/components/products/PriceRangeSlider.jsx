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
      <div className="product-price-range" onPointerDown={handleRailPointer}
        onPointerMove={(event) => { if (dragging.current?.pointerId === event.pointerId) move(dragging.current.bound, pointerPrice(event)); }}
        onPointerUp={stopDragging} onPointerCancel={stopDragging}
        style={{ '--range-start': `${min / maximum * 100}%`, '--range-end': `${max / maximum * 100}%` }}>
        <div className="product-price-rail" aria-hidden="true"><span /></div>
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
