import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import { catalogSearchParams } from '../../services/catalogQuery.js';
import { homeCategoryIcon } from '../../data/homeCatalog.js';
import { ProductService } from '../../services/ProductService.js';
import { loadCategoryBrands } from '../../services/categoryNavigationApi.js';
import StoreIcon from '../StoreIcon.jsx';

const closeDelay = 180;

function categoryLink(categoryId, brands = []) {
  return `${paths.products}?${catalogSearchParams({ categoryId, brands })}`;
}

function CategoryBrands({ categoryId, cache, onNavigate }) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(() => cache.has(categoryId)
    ? { status: 'success', items: cache.get(categoryId) } : { status: 'loading', items: [] });

  useEffect(() => {
    if (cache.has(categoryId)) return;
    const controller = new AbortController();
    setState({ status: 'loading', items: [] });
    loadCategoryBrands(categoryId, { signal: controller.signal }).then((items) => {
      if (controller.signal.aborted) return;
      cache.set(categoryId, items);
      setState({ status: 'success', items });
    }).catch((error) => {
      if (!controller.signal.aborted) setState({ status: 'error', items: [], error: error.message });
    });
    return () => controller.abort();
  }, [categoryId, cache, attempt]);

  return <div className={`
category-filter-group category-filter-group-brands
  component:min-w-0 component:[&_h3]:pb-[12px] component:[&_h3]:text-[length:13px] component:[&_h3]:text-[color:#303030] component:[&_h3]:[line-height:20px]
  component:[&_h3]:[font-weight:700] component:[&_ul]:grid component:[&_ul]:[gap:2px] component:[&_a]:ml-[-8px] component:[&_a]:flex component:[&_a]:min-h-[34px]
  component:[&_a]:items-center component:[&_a]:text-[length:12px] component:[&_a]:text-[color:#616161] component:[&_a]:[line-height:20px]
  component:[&_a]:[overflow-wrap:anywhere] component:[&_a]:[padding:7px_8px_7px_8px] component:[&_a]:[border-radius:5px] component:[&_a:hover]:text-[color:#342b12]
  component:[&_a:hover]:[background:#fff7df] component:max-767:[&_h3]:text-[length:12px] component:max-767:[&_a]:min-h-[38px] component:max-767:[&_a]:text-[length:12px]
  component:[.category-brands-content_&_ul]:grid-cols-[repeat(auto-fit,_minmax(min(140px,_100%),_1fr))] component:[.category-brands-content_&_ul]:[gap:10px]
  component:[.category-brands-content_&_a]:min-h-[44px] component:[.category-brands-content_&_a]:justify-center component:[.category-brands-content_&_a]:text-center
  component:[.category-brands-content_&_a]:text-[length:14px] component:[.category-brands-content_&_a]:[padding:10px_14px_10px_14px]
  component:[.category-brands-content_&_a]:[margin:0px] component:[.category-brands-content_&_a]:[border-radius:8px]
  component:[.category-brands-content_&_a]:[border:1px_solid_#e9e9e9]
`} aria-busy={state.status === 'loading'}>
    <h3>Thương hiệu</h3>
    {state.status === 'loading' && <p className="category-menu-status component:text-[length:13px] component:text-[color:#616161] component:[line-height:1.6] component:[overflow-wrap:anywhere] component:[padding:12px]" role="status">Đang tải thương hiệu…</p>}
    {state.status === 'error' && <div className="category-menu-status component:text-[length:13px] component:text-[color:#616161] component:[line-height:1.6] component:[overflow-wrap:anywhere] component:[padding:12px]">
      <p role="alert">{state.error}</p>
      <button className={`
category-retry
  component:mt-[8px] component:min-h-[36px] component:text-[color:#695214] component:[padding:6px_12px_6px_12px] component:[border-radius:6px]
  component:[border:1px_solid_#e0c76d] component:[background:#fff7dc]
`} type="button" onClick={() => setAttempt((value) => value + 1)}>Thử lại</button>
    </div>}
    {state.status === 'success' && (state.items.length
      ? <ul>{state.items.map((brand) => <li key={brand}>
        <Link to={categoryLink(categoryId, [brand])} onClick={onNavigate}>{brand}</Link>
      </li>)}</ul>
      : <p className="category-menu-status component:text-[length:13px] component:text-[color:#616161] component:[line-height:1.6] component:[overflow-wrap:anywhere] component:[padding:12px]" role="status">Danh mục này chưa có thương hiệu.</p>)}
  </div>;
}

export default function CategoryDropdown() {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [categoryState, setCategoryState] = useState({ status: 'loading', items: [] });
  const [categoryAttempt, setCategoryAttempt] = useState(0);
  const brandCache = useRef(new Map());
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const closeTimer = useRef(null);
  const pointerType = useRef(null);
  const keyboardNavigation = useRef(false);
  const { pathname, search } = useLocation();
  const [searchParams] = useSearchParams();
  const categories = categoryState.items;
  const currentId = pathname === paths.products ? searchParams.get('categoryId') : null;
  const currentSlug = pathname === paths.products ? searchParams.get('danhMuc') : null;
  const currentCategory = currentId || currentSlug
    ? categories.find((category) => currentId ? category.id === currentId : category.slug === currentSlug) : null;
  const activeCategory = categories.find((category) => category.id === selectedId) ?? currentCategory ?? categories[0];

  useEffect(() => {
    const controller = new AbortController();
    setCategoryState({ status: 'loading', items: [] });
    ProductService.getCategories({ signal: controller.signal }).then((items) => {
      if (!controller.signal.aborted) setCategoryState({ status: 'success', items });
    }).catch((error) => {
      if (!controller.signal.aborted) setCategoryState({ status: 'error', items: [], error: error.message });
    });
    return () => controller.abort();
  }, [categoryAttempt]);

  function cancelClose() {
    clearTimeout(closeTimer.current);
  }

  function closeMenu() {
    cancelClose();
    setOpen(false);
  }

  function openMenu() {
    cancelClose();
    setOpen(true);
  }

  function selectCategory(id) {
    cancelClose();
    setSelectedId(id);
  }

  useEffect(() => {
    clearTimeout(closeTimer.current);
    setOpen(false);
    setSelectedId('');
  }, [pathname, search]);

  useEffect(() => {
    if (open && keyboardNavigation.current && document.activeElement === toggleRef.current) {
      rootRef.current?.querySelector('.category-row-button')?.focus();
    }
  }, [open, categories]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open) return;
    function handleOutside(event) {
      if (!rootRef.current?.contains(event.target)) {
        clearTimeout(closeTimer.current);
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [open]);

  function handleKeyDown(event) {
    keyboardNavigation.current = true;
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
      toggleRef.current?.focus();
    }
    if (event.target === toggleRef.current && event.key === 'ArrowDown') {
      event.preventDefault();
      if (open) rootRef.current?.querySelector('.category-row-button')?.focus();
      else openMenu();
    }
  }

  function handleCategoryKey(event, index) {
    const direction = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (direction) {
      event.preventDefault();
      const buttons = rootRef.current?.querySelectorAll('.category-row-button');
      buttons?.[(index + direction + categories.length) % categories.length]?.focus();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      rootRef.current?.querySelector('.category-mega-panel:not([hidden]) .category-mega-heading a')?.focus();
    }
  }

  return (
    <div className={`
category-menu
  component:relative component:flex component:self-stretch component:shrink-[0] component:items-center component:max-767:min-h-[42px] component:[.site-header_&]:static
  component:[.site-header_&]:self-auto override:max-767:[.site-header_&]:hidden
`} ref={rootRef}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          keyboardNavigation.current = false;
          openMenu();
        }
      }}
      onPointerDownCapture={() => { keyboardNavigation.current = false; }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse') return;
        cancelClose();
        closeTimer.current = setTimeout(() => {
          // Giữ menu khi người dùng vẫn điều hướng bằng bàn phím.
          if (!keyboardNavigation.current || !rootRef.current?.contains(document.activeElement)) setOpen(false);
        }, closeDelay);
      }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) closeMenu(); }}
      onKeyDown={handleKeyDown}>
      <button ref={toggleRef} className={`
category-toggle
  component:flex component:min-h-[40px] component:min-w-[208px] component:items-center component:text-[length:16px] component:text-[color:#202020]
  component:[font-weight:600] component:[padding:8px_20px_8px_20px] component:[border-radius:8px] component:[gap:10px] component:[background:#ffe596]
  component:[&:hover]:[background:#ffdc74] component:max-1199:min-w-[188px] component:max-1023:min-w-[168px] component:max-767:min-h-[38px] component:max-767:min-w-[140px]
  component:max-767:pl-[12px] component:max-767:pr-[12px] component:max-767:text-[length:14px] component:max-479:min-w-[126px] component:max-479:pl-[10px]
  component:max-479:pr-[10px] component:max-479:[gap:8px] component:[.site-header_&]:min-h-[42px] component:[.site-header_&]:min-w-0
  component:[.site-header_&]:[padding:10px] component:[.site-header_&]:[border-radius:12px] component:[.site-header_&]:[border:1px_solid_#17213320]
  component:[.site-header_&]:[gap:0] component:[.site-header_&]:[background:transparent] component:[.site-header_&_>_span]:hidden
  component:[.site-header_&:hover]:text-[color:var(--header-link-hover)] component:[.site-header_&:hover]:[background:#ffffff40]
  component:max-1023:[.site-header_&]:pl-[12px] component:max-1023:[.site-header_&]:pr-[12px] component:max-1023:[.site-header_&]:[gap:8px]
  component:max-1023:[.site-header_&_>_span]:[display:inline] component:max-1023:[.site-header_&_>_span]:text-[length:13px]
`} type="button" aria-label="Danh mục sản phẩm" aria-expanded={open} aria-controls="category-links"
        onPointerDown={(event) => { pointerType.current = event.pointerType; }}
        onClick={(event) => {
          // Rê chuột đã mở menu; nhấn chuột không đóng lại ngay.
          if (event.detail > 0 && pointerType.current === 'mouse') openMenu();
          else if (open) closeMenu();
          else openMenu();
        }}>
        <StoreIcon name="menu" size={18} /><span>Danh mục</span>
        <StoreIcon name="chevron" size={14} className={(open ? 'is-rotated' : '' || '') + " component:[.category-toggle_&:where(.is-rotated)]:[transform:rotate(180deg)]"} />
      </button>

      <div id="category-links" className={`
category-dropdown
  component:absolute component:top-full component:left-0 component:z-[30] component:grid component:max-h-[min(640px,_calc(100dvh_-_140px))]
  component:w-[min(1024px,_calc(100vw_-_96px))] component:grid-cols-[224px_minmax(0,_1fr)] component:[overflow-y:auto] component:[overscroll-behavior:contain]
  component:[border-top-width:3px] component:[border-top-color:#f1ce45] component:[border-right-width:1px] component:[border-right-color:#e5e5e5]
  component:[border-bottom-width:1px] component:[border-bottom-color:#e5e5e5] component:[border-left-width:1px] component:[border-left-color:#e5e5e5]
  component:[box-shadow:0_18px_40px_#17213326] component:[border-radius:0_0_14px_14px] component:[border-style:solid] component:[background:white]
  component:max-1199:w-[min(1024px,_calc(100vw_-_64px))] component:max-1023:grid-cols-[190px_minmax(0,_1fr)] component:max-767:max-h-[min(680px,_calc(100dvh_-_192px))]
  component:max-767:w-[calc(100vw_-_32px)] component:max-767:grid-cols-[minmax(0,_1fr)] component:[.site-header_&]:top-full
  component:[.site-header_&]:left-[max(24px,_calc((100vw_-_1144px)_/_2))] component:[.site-header_&]:max-h-[min(640px,_calc(100dvh_-_104px))]
  component:[.site-header_&]:w-[min(1024px,_calc(100vw_-_48px))] component:max-1023:[.site-header_&]:left-[24px]
  component:max-1023:[.site-header_&]:max-h-[min(640px,_calc(100dvh_-_var(--header-menu-bottom,_245px)_-_16px))] component:max-767:[.site-header_&]:left-[16px]
  component:max-767:[.site-header_&]:w-[calc(100vw_-_32px)]
`} hidden={!open}>
        <div className={`
category-list-panel
  component:flex component:flex-col component:[border-right-width:1px] component:[border-right-style:solid] component:[border-right-color:#ececec]
  component:[padding:18px_10px_14px_10px] component:[background:#fafafa] component:max-767:[border-right-width:0] component:max-767:[border-right-style:none]
  component:max-767:[border-right-color:currentColor] component:max-767:[border-bottom-width:1px] component:max-767:[border-bottom-style:solid]
  component:max-767:[border-bottom-color:#e9e9e9] component:max-767:[padding:12px] override:mt-[26px] override:max-767:[padding:16px]
`}>
          {categoryState.status === 'loading' && <p className="category-menu-status component:text-[length:13px] component:text-[color:#616161] component:[line-height:1.6] component:[overflow-wrap:anywhere] component:[padding:12px]" role="status">Đang tải danh mục…</p>}
          {categoryState.status === 'error' && <div className="category-menu-status component:text-[length:13px] component:text-[color:#616161] component:[line-height:1.6] component:[overflow-wrap:anywhere] component:[padding:12px]">
            <p role="alert">{categoryState.error}</p>
            <button className={`
category-retry
  component:mt-[8px] component:min-h-[36px] component:text-[color:#695214] component:[padding:6px_12px_6px_12px] component:[border-radius:6px]
  component:[border:1px_solid_#e0c76d] component:[background:#fff7dc]
`} type="button" onClick={() => setCategoryAttempt((value) => value + 1)}>Thử lại</button>
          </div>}
          {categoryState.status === 'success' && !categories.length && <p className="category-menu-status component:text-[length:13px] component:text-[color:#616161] component:[line-height:1.6] component:[overflow-wrap:anywhere] component:[padding:12px]" role="status">Chưa có danh mục.</p>}
          <ul className="category-list component:grid component:[gap:4px] component:max-767:grid-cols-[repeat(2,_minmax(0,_1fr))] component:max-767:[gap:6px]">
            {categories.map((category, index) => (
              <li key={category.id}>
                <button id={`category-trigger-${category.id}`} type="button" className={(`category-row-button${activeCategory?.id === category.id ? ' is-active' : ''}` || '') + " component:flex component:min-h-[52px] component:w-full component:items-center component:text-left component:text-[length:14px] component:text-[color:#414141] component:[font-weight:500] component:[padding:12px] component:[border-radius:8px] component:[border:1px_solid_transparent] component:[gap:12px] component:[&_>_span]:flex-[1] component:[&_>_span]:min-w-0 component:[&_>_span]:[overflow-wrap:anywhere] component:[&:hover]:text-[color:#252525] component:[&:hover]:[border-color:#f3e3aa] component:[&:hover]:[background:#fff3cb] component:[&.is-active]:text-[color:#252525] component:[&.is-active]:[font-weight:600] component:[&.is-active]:[border-color:#f3e3aa] component:[&.is-active]:[background:#fff3cb] component:max-767:min-h-[44px] component:max-767:text-[length:12px] component:max-767:[padding:8px_10px_8px_10px] component:max-767:[gap:8px]"}
                  aria-expanded={activeCategory?.id === category.id} aria-controls={`category-panel-${category.id}`}
                  onPointerEnter={(event) => { if (event.pointerType === 'mouse') selectCategory(category.id); }}
                  onFocus={() => selectCategory(category.id)} onClick={() => selectCategory(category.id)}
                  onKeyDown={(event) => handleCategoryKey(event, index)}>
                  <StoreIcon name={homeCategoryIcon(category)} size={22} /><span>{category.name}</span><StoreIcon name="chevron" size={16} />
                </button>
              </li>
            ))}
          </ul>
          <Link className={`
category-all-link
  component:[.category-dropdown_&]:flex component:[.category-dropdown_&]:min-h-[44px] component:[.category-dropdown_&]:items-center component:[.category-dropdown_&]:mt-auto
  component:[.category-dropdown_&]:justify-between component:[.category-dropdown_&]:text-[length:12px] component:[.category-dropdown_&]:text-[color:#535353]
  component:[.category-dropdown_&]:[border-top-width:1px] component:[.category-dropdown_&]:[border-top-style:solid]
  component:[.category-dropdown_&]:[border-top-color:#e7e7e7] component:[.category-dropdown_&]:[font-weight:500] component:[.category-dropdown_&]:[padding:12px]
  component:[.category-dropdown_&]:[gap:10px] component:[&:hover]:text-[color:var(--color-brand)] component:max-767:[.category-dropdown_&]:mt-[10px]
  component:max-767:[.category-dropdown_&]:min-h-[38px] component:max-767:[.category-dropdown_&]:text-[length:11px]
  component:max-767:[.category-dropdown_&]:[padding:8px_4px_0_4px]
`} to={paths.products} onClick={closeMenu}>Tất cả sản phẩm <StoreIcon name="arrow" size={16} /></Link>
        </div>

        {categories.map((category) => (
          <section key={category.id} id={`category-panel-${category.id}`} className="category-mega-panel component:min-w-0 component:[padding:24px_28px_28px_28px] component:max-1023:[padding:22px] component:max-767:[padding:18px]"
            aria-labelledby={`category-trigger-${category.id}`} hidden={activeCategory?.id !== category.id}>
            <div className={`
category-mega-heading
  component:flex component:items-center component:justify-between component:[gap:16px] component:[&_h2]:mt-0 component:[&_h2]:text-[length:23px]
  component:[&_h2]:text-[color:#292929] component:[&_h2]:[line-height:30px] component:[&_h2]:[font-weight:700] component:[&_h2]:[--tw-tracking:-.4px]
  component:[&_h2]:tracking-[-.4px] component:[&_h2]:min-w-0 component:[&_h2]:[overflow-wrap:anywhere] component:[&_>_a]:inline-flex component:[&_>_a]:min-h-[36px]
  component:[&_>_a]:shrink-[0] component:[&_>_a]:items-center component:[&_>_a]:text-[length:12px] component:[&_>_a]:text-[color:#695214] component:[&_>_a]:[font-weight:500]
  component:[&_>_a]:[padding:7px_10px_7px_10px] component:[&_>_a]:[border-radius:6px] component:[&_>_a]:[gap:8px] component:[&_>_a]:[background:#fff7dc]
  component:[&_>_a:hover]:[background:#ffedaf] component:max-767:[&_h2]:text-[length:20px] component:max-767:[&_h2]:[line-height:26px]
  component:max-767:[&_>_a]:text-[length:11px]
`}>
              <h2>{category.name}</h2>
              <Link to={categoryLink(category.id)} aria-current={currentCategory?.id === category.id && !searchParams.get('keyword') && !searchParams.has('brands') && !searchParams.has('minPrice') && !searchParams.has('maxPrice') ? 'page' : undefined} onClick={closeMenu}>
                Xem tất cả <StoreIcon name="arrow" size={15} />
              </Link>
            </div>
            <div className="category-brands-content component:mt-[20px] component:pt-[20px] component:[border-top-width:1px] component:[border-top-style:solid] component:[border-top-color:#ededed]">
              {open && activeCategory?.id === category.id && <CategoryBrands categoryId={category.id} cache={brandCache.current} onNavigate={closeMenu} />}
            </div>
          </section>
        ))}
        <span className="sr-only" role="status" aria-live="polite">{open && activeCategory ? `Đang xem danh mục ${activeCategory.name}` : ''}</span>
      </div>
    </div>
  );
}
