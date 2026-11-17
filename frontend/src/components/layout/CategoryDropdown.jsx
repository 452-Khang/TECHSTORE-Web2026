import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { categoryNavigation } from '../../config/categoryNavigation.js';
import { categoryPath, paths } from '../../config/storefront.js';
import StoreIcon from '../StoreIcon.jsx';

const closeDelay = 180;

export default function CategoryDropdown() {
  const [open, setOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(categoryNavigation[0].slug);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const closeTimer = useRef(null);
  const pointerType = useRef(null);
  const keyboardNavigation = useRef(false);
  const { pathname, search } = useLocation();
  const [searchParams] = useSearchParams();
  const activeCategory = categoryNavigation.find((category) => category.slug === selectedSlug) ?? categoryNavigation[0];
  const currentCategory = pathname === paths.products ? searchParams.get('danhMuc') : null;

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

  function selectCategory(slug) {
    cancelClose();
    setSelectedSlug(slug);
  }

  useEffect(() => {
    clearTimeout(closeTimer.current);
    setOpen(false);
    if (categoryNavigation.some((category) => category.slug === currentCategory)) {
      setSelectedSlug(currentCategory);
    }
  }, [pathname, search, currentCategory]);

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
      openMenu();
      // Đợi panel mở rồi mới chuyển focus.
      requestAnimationFrame(() => rootRef.current?.querySelector('.category-row-button')?.focus());
    }
  }

  function handleCategoryKey(event, index) {
    const direction = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (direction) {
      event.preventDefault();
      const buttons = rootRef.current?.querySelectorAll('.category-row-button');
      buttons?.[(index + direction + categoryNavigation.length) % categoryNavigation.length]?.focus();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      rootRef.current?.querySelector('.category-mega-panel:not([hidden]) .category-mega-heading a')?.focus();
    }
  }

  return (
    <div className="category-menu" ref={rootRef}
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
      <button ref={toggleRef} className="category-toggle" type="button" aria-label="Danh mục sản phẩm" aria-expanded={open} aria-controls="category-links"
        onPointerDown={(event) => { pointerType.current = event.pointerType; }}
        onClick={(event) => {
          // Rê chuột đã mở menu; nhấn chuột không đóng lại ngay.
          if (event.detail > 0 && pointerType.current === 'mouse') openMenu();
          else if (open) closeMenu();
          else openMenu();
        }}>
        <StoreIcon name="menu" size={18} /><span>Danh mục</span>
        <StoreIcon name="chevron" size={14} className={open ? 'is-rotated' : ''} />
      </button>

      <div id="category-links" className="category-dropdown" hidden={!open}>
        <div className="category-list-panel">
          <ul className="category-list">
            {categoryNavigation.map((category, index) => (
              <li key={category.slug}>
                <button id={`category-trigger-${category.slug}`} type="button" className={`category-row-button${selectedSlug === category.slug ? ' is-active' : ''}`}
                  aria-expanded={selectedSlug === category.slug} aria-controls={`category-panel-${category.slug}`}
                  onPointerEnter={(event) => { if (event.pointerType === 'mouse') selectCategory(category.slug); }}
                  onFocus={() => selectCategory(category.slug)} onClick={() => selectCategory(category.slug)}
                  onKeyDown={(event) => handleCategoryKey(event, index)}>
                  <StoreIcon name={category.slug} size={22} /><span>{category.label}</span><StoreIcon name="chevron" size={16} />
                </button>
              </li>
            ))}
          </ul>
          <Link className="category-all-link" to={paths.products} onClick={closeMenu}>Tất cả sản phẩm <StoreIcon name="arrow" size={16} /></Link>
        </div>

        {categoryNavigation.map((category) => (
          <section key={category.slug} id={`category-panel-${category.slug}`} className="category-mega-panel"
            aria-labelledby={`category-trigger-${category.slug}`} hidden={selectedSlug !== category.slug}>
            <div className="category-mega-heading">
              <h2>{category.label}</h2>
              <Link to={categoryPath(category.slug)} aria-current={currentCategory === category.slug && !searchParams.get('keyword') && !searchParams.has('minPrice') && !searchParams.has('maxPrice') ? 'page' : undefined} onClick={closeMenu}>
                Xem tất cả <StoreIcon name="arrow" size={15} />
              </Link>
            </div>
            <div className="category-group-grid">
              {category.groups.map((group) => (
                <div className={`category-filter-group category-filter-group-${group.id}`} key={group.id}>
                  <h3>{group.title}</h3>
                  <ul>{group.items.map((item) => <li key={item.label}>
                    <Link to={categoryPath(category.slug, item.filters)} onClick={closeMenu}>{item.label}</Link>
                  </li>)}</ul>
                </div>
              ))}
            </div>
          </section>
        ))}
        <span className="sr-only" role="status" aria-live="polite">{open ? `Đang xem danh mục ${activeCategory.label}` : ''}</span>
      </div>
    </div>
  );
}
