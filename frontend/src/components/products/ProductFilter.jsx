import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import StoreIcon from '../StoreIcon.jsx';
import { validatePriceRange } from '../../services/catalogQuery.js';
import { emptyProductFilter, normalizeProductFilter, pricePresets, productFilterCount } from './productFilterModel.js';
import './product-filter.css';

function FilterChip({ active, children, onClick }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}
      className={`relative flex min-h-11 items-center justify-center rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors focus-visible:outline-red-600 ${active
        ? 'border-red-600 bg-red-50 text-red-700' : 'border-neutral-200 bg-white text-neutral-700 hover:border-red-300 hover:bg-red-50/50'}`}>
      {children}
      {active && <span className="absolute -right-px -top-px grid size-4 place-items-center rounded-bl-md rounded-tr-lg bg-red-600 text-white"><StoreIcon name="check" size={11} /></span>}
    </button>
  );
}

function BrandFilter({ brands, selected, loading, error, onRetry, onChange }) {
  const options = [...new Set([...brands, ...selected])];
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 w-full text-base font-semibold text-neutral-900">Thương hiệu <span className="ml-2 text-xs font-normal text-neutral-500">Có thể chọn nhiều</span></legend>
      {loading && <p className="mb-3 text-sm text-neutral-500" role="status">Đang tải thương hiệu…</p>}
      {error && <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert"><p>{error}</p><button type="button" onClick={onRetry} className="mt-1 min-h-9 font-semibold underline underline-offset-4">Thử lại</button></div>}
      <div className="grid max-h-52 grid-cols-3 gap-2 overflow-y-auto overscroll-contain p-px sm:grid-cols-4" tabIndex={options.length > 12 ? 0 : undefined} role="group" aria-label="Danh sách thương hiệu">
        {options.map((brand) => <FilterChip key={brand} active={selected.includes(brand)} onClick={() => onChange(selected.includes(brand) ? selected.filter((item) => item !== brand) : [...selected, brand])}>{brand}</FilterChip>)}
      </div>
      {!loading && !error && options.length === 0 && <p className="text-sm text-neutral-500">Chưa có thương hiệu.</p>}
    </fieldset>
  );
}

function PriceFilter({ value, onChange, error, id, minInputRef }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 text-base font-semibold text-neutral-900">Khoảng giá</legend>
      <div className="mb-5 grid grid-cols-2 gap-2">
        {pricePresets.map((preset) => <FilterChip key={preset.label} active={value.minPrice === preset.minPrice && value.maxPrice === preset.maxPrice}
          onClick={() => onChange({ minPrice: preset.minPrice, maxPrice: preset.maxPrice })}>{preset.label}</FilterChip>)}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-3">
        {[['minPrice', 'Từ', '0'], ['maxPrice', 'Đến', 'Không giới hạn']].map(([name, label, placeholder], index) => (
          <div key={name} className={index === 1 ? 'col-start-3' : ''}>
            <label htmlFor={`${id}-${name}`} className="mb-2 block text-xs font-medium text-neutral-600">{label}</label>
            <div className={`flex min-h-11 items-center rounded-lg border bg-white px-3 transition-shadow focus-within:ring-2 ${error ? 'border-red-400 focus-within:ring-red-100' : 'border-neutral-300 focus-within:border-red-500 focus-within:ring-red-100'}`}>
              <input ref={index === 0 ? minInputRef : undefined} id={`${id}-${name}`} name={name} type="text" inputMode="numeric" autoComplete="off"
                value={value[name]} maxLength={16} placeholder={placeholder} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-price-error` : undefined}
                onChange={(event) => onChange({ [name]: event.target.value.replace(/[.,\s]/g, '') })}
                className="min-w-0 w-full border-0 bg-transparent py-2 text-sm text-neutral-900 outline-none focus-visible:outline-none" />
              <span className="ml-1 text-xs text-neutral-400" aria-hidden="true">₫</span>
            </div>
          </div>
        ))}
        <span className="col-start-2 row-start-1 mb-3 text-neutral-400" aria-hidden="true">–</span>
      </div>
      {error && <p id={`${id}-price-error`} className="mt-2 text-xs leading-5 text-red-700" role="alert">{error}</p>}
    </fieldset>
  );
}

/** Controlled component: changes become active only when onApply is called. */
export default function ProductFilter({ value = emptyProductFilter, brands = [], onApply, brandsLoading = false, brandsError = '', onRetryBrands }) {
  const id = useId();
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);
  const minInputRef = useRef(null);
  const closeTimer = useRef(null);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [draft, setDraft] = useState(() => normalizeProductFilter(value));
  const [priceError, setPriceError] = useState('');
  const [position, setPosition] = useState({});
  const count = productFilterCount(value);

  const closePanel = useCallback(() => {
    if (!dialogRef.current?.open) return;
    setClosing(true);
    clearTimeout(closeTimer.current);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    closeTimer.current = setTimeout(() => {
      dialogRef.current?.close();
      setOpen(false);
      setClosing(false);
      triggerRef.current?.focus({ preventScroll: true });
    }, reducedMotion ? 0 : 150);
  }, []);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open) return;
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const currentPadding = parseFloat(getComputedStyle(document.body).paddingRight) || 0;
    document.body.style.overflow = 'hidden';
    if (scrollbar) document.body.style.paddingRight = `${currentPadding + scrollbar}px`;
    return () => { document.body.style.overflow = overflow; document.body.style.paddingRight = paddingRight; };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    function updatePosition() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.min(600, window.innerWidth - 32);
      const left = Math.max(16, Math.min(rect.left, window.innerWidth - width - 16));
      const below = window.innerHeight - rect.bottom - 26;
      const above = rect.top - 26;
      const placeAbove = below < 320 && above > below;
      const maxHeight = Math.max(200, placeAbove ? above : below);
      const height = Math.min(dialogRef.current?.scrollHeight || 560, maxHeight);
      setPosition({ '--filter-left': `${left}px`, '--filter-top': `${placeAbove ? Math.max(16, rect.top - height - 10) : rect.bottom + 10}px`, '--filter-max-height': `${maxHeight}px` });
    }
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => { window.removeEventListener('resize', updatePosition); window.removeEventListener('scroll', updatePosition, true); };
  }, [open, brands.length, brandsLoading, brandsError]);

  function openPanel() {
    setDraft(normalizeProductFilter(value));
    setPriceError('');
    setClosing(false);
    dialogRef.current.showModal();
    setOpen(true);
  }

  function applyFilters(event) {
    event.preventDefault();
    const error = validatePriceRange(draft.minPrice, draft.maxPrice);
    setPriceError(error);
    if (error) { minInputRef.current?.focus(); return; }
    onApply(normalizeProductFilter(draft));
    closePanel();
  }

  function handlePanelKeyDown(event) {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closePanel(); return; }
    if (event.key !== 'Tab') return;
    const elements = [...dialogRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex="0"]')]
      .filter((element) => element.getClientRects().length > 0);
    const first = elements[0];
    const last = elements.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }

  return (
    <>
      <button ref={triggerRef} type="button" onClick={openPanel} aria-haspopup="dialog" aria-expanded={open} aria-controls={`${id}-dialog`}
        className={`product-filter-trigger inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${count ? 'border-red-600 bg-red-50 text-red-700' : 'border-neutral-300 bg-white text-neutral-800 hover:border-red-400 hover:text-red-700'}`}>
        <StoreIcon name="filter" size={18} /><span>Bộ lọc</span>
        {count > 0 && <span className="grid size-5 place-items-center rounded-full bg-red-600 text-[11px] font-semibold text-white" aria-label={`${count} điều kiện đang áp dụng`}>{count}</span>}
      </button>
      {createPortal(
        <dialog ref={dialogRef} id={`${id}-dialog`} aria-labelledby={`${id}-title`} className={`product-filter-dialog ${closing ? 'is-closing' : ''}`} style={position}
          onKeyDown={handlePanelKeyDown}
          onCancel={(event) => { event.preventDefault(); closePanel(); }}
          onClose={() => { setOpen(false); setClosing(false); }}
          onClick={(event) => { if (event.target === event.currentTarget) closePanel(); }}>
          <form onSubmit={applyFilters} className="flex min-h-0 flex-1 flex-col">
            <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-neutral-300 md:hidden" aria-hidden="true" />
            <header className="flex shrink-0 items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-lg bg-red-50 text-red-600"><StoreIcon name="filter" size={18} /></span><h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight text-neutral-900">Bộ lọc sản phẩm</h2></div>
              <button type="button" onClick={closePanel} aria-label="Đóng bộ lọc" className="grid size-10 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"><StoreIcon name="close" size={20} /></button>
            </header>
            <div className="product-filter-content min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
              <BrandFilter brands={brands} selected={draft.brands} loading={brandsLoading} error={brandsError} onRetry={onRetryBrands}
                onChange={(selected) => setDraft((current) => ({ ...current, brands: selected }))} />
              <div className="border-t border-neutral-100 pt-5"><PriceFilter id={id} value={draft} error={priceError} minInputRef={minInputRef}
                onChange={(changes) => { setDraft((current) => ({ ...current, ...changes })); setPriceError(''); }} /></div>
            </div>
            <footer className="product-filter-footer grid shrink-0 grid-cols-[1fr_1.6fr] gap-3 border-t border-neutral-200 bg-white px-5 pt-4 sm:px-6">
              <button type="button" onClick={() => { setDraft(normalizeProductFilter()); setPriceError(''); }} className="min-h-11 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50">Bỏ chọn</button>
              <button type="submit" className="min-h-11 rounded-lg border border-red-600 bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-red-600">Xem kết quả</button>
            </footer>
          </form>
        </dialog>, document.body,
      )}
    </>
  );
}
