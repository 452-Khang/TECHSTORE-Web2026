import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import StoreIcon from '../StoreIcon.jsx';
import { productDescriptionText, sanitizeProductDescription } from './productDetailUtils.js';

const collapsedContentHeight = 320;

export default function ProductDescription({ description }) {
  const contentId = useId();
  const contentRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const content = useMemo(() => {
    const rawDescription = description ?? '';
    return {
      html: sanitizeProductDescription(rawDescription),
      text: productDescriptionText(rawDescription),
    };
  }, [description]);

  useLayoutEffect(() => {
    setExpanded(false);
    const element = contentRef.current;
    if (!element) {
      setHasOverflow(false);
      return;
    }

    const measure = () => {
      const overflows = element.getBoundingClientRect().height > collapsedContentHeight;
      setHasOverflow(overflows);
      if (!overflows) setExpanded(false);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [content.html, content.text]);

  if (!content.text) return null;

  return (
    <section className={`
detail-section pd-description-section
  component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[padding:clamp(18px,_2.5vw,_28px)] component:[.product-detail-page_&]:[border-radius:12px]
  component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:[.product-detail-page_&_h2]:relative component:[.product-detail-page_&_h2]:pl-[16px] component:[.product-detail-page_&_h2]:text-[length:clamp(19px,_2vw,_23px)]
  component:[.product-detail-page_&_h2]:text-[color:var(--pd-ink)] component:[.product-detail-page_&_h2]:[line-height:1.4]
  component:[.product-detail-page_&_h2]:[font-weight:700] component:[.product-detail-page_&_h2]:[--tw-tracking:-.4px] component:[.product-detail-page_&_h2]:tracking-[-.4px]
  component:[.product-detail-page_&_h2]:[margin:0_0_20px_0] component:[.product-detail-page_&_h2::before]:absolute component:[.product-detail-page_&_h2::before]:top-[3px]
  component:[.product-detail-page_&_h2::before]:bottom-[3px] component:[.product-detail-page_&_h2::before]:left-0 component:[.product-detail-page_&_h2::before]:w-[4px]
  component:[.product-detail-page_&_h2::before]:[content:''] component:[.product-detail-page_&_h2::before]:[border-radius:4px]
  component:[.product-detail-page_&_h2::before]:[background:var(--pd-yellow)] component:max-479:[.product-detail-page_&]:[padding:18px_14px_18px_14px]
  component:max-479:[.product-detail-page_&]:[border-radius:12px]
`} aria-labelledby="detail-description-title">
      <h2 id="detail-description-title">Mô tả sản phẩm</h2>
      <div id={contentId} className="pd-description-viewport component:relative component:overflow-hidden"
        style={{ height: expanded ? 'auto' : collapsedContentHeight }}>
      <div ref={contentRef} className={`
detail-description
  component:flow-root component:[.product-detail-page_&]:text-[length:16px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  component:[.product-detail-page_&]:[line-height:1.7] component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&_:first-child]:mt-0
  component:[.product-detail-page_&_:last-child]:mb-0 component:[.product-detail-page_&_p]:mt-[16px] component:[.product-detail-page_&_p]:mb-[16px]
  component:[.product-detail-page_&_ul]:mt-[16px] component:[.product-detail-page_&_ul]:mb-[16px] component:[.product-detail-page_&_ul]:pl-[24px]
  component:[.product-detail-page_&_ul]:[list-style:revert] component:[.product-detail-page_&_ol]:mt-[16px] component:[.product-detail-page_&_ol]:mb-[16px]
  component:[.product-detail-page_&_ol]:pl-[24px] component:[.product-detail-page_&_ol]:[list-style:revert] component:[.product-detail-page_&_blockquote]:mt-[16px]
  component:[.product-detail-page_&_blockquote]:mb-[16px] component:[.product-detail-page_&_a]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&_a]:underline-offset-[3px] component:[.product-detail-page_&_a]:[text-decoration-line:underline]
  component:[.product-detail-page_&_a]:[text-decoration-style:solid] component:[.product-detail-page_&_a]:[text-decoration-color:currentColor]
  component:[.product-detail-page_&_a]:[text-decoration-thickness:auto]
`} onFocusCapture={() => { if (hasOverflow) setExpanded(true); }} dangerouslySetInnerHTML={{ __html: content.html }} />
        {hasOverflow && !expanded && <div aria-hidden="true"
          className="component:pointer-events-none component:absolute component:inset-x-0 component:bottom-0 component:h-[64px] component:bg-[linear-gradient(transparent,var(--pd-card))]" />}
      </div>
      {hasOverflow && <div className="component:mt-[20px] component:flex component:justify-center">
        <button type="button" className="pd-description-toggle component:inline-flex component:min-h-[44px] component:items-center component:justify-center component:gap-[8px] component:rounded-[10px] component:border component:border-[color:var(--pd-brand)] component:px-[20px] component:py-[10px] component:text-[color:var(--pd-brand)] component:font-semibold component:hover:bg-[color:var(--pd-surface)]"
          aria-expanded={expanded} aria-controls={contentId} onClick={() => setExpanded((current) => !current)}>
          {expanded ? 'Thu gọn' : 'Xem thêm'}
          <span className={expanded ? 'component:block component:rotate-180' : 'component:block'}>
            <StoreIcon name="chevron" size={18} />
          </span>
        </button>
      </div>}
    </section>
  );
}
