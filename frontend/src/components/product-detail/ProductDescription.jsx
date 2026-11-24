import { useMemo } from 'react';
import { productDescriptionText, sanitizeProductDescription } from './productDetailUtils.js';

export default function ProductDescription({ description }) {
  const content = useMemo(() => {
    const rawDescription = description ?? '';
    return {
      html: sanitizeProductDescription(rawDescription),
      text: productDescriptionText(rawDescription),
    };
  }, [description]);

  if (!content.text) return null;

  return (
    <section className={`
detail-section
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
      <div className={`
detail-description
  component:[.product-detail-page_&]:max-w-[70ch] component:[.product-detail-page_&]:text-[length:16px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  component:[.product-detail-page_&]:[line-height:1.7] component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&_:first-child]:mt-0
  component:[.product-detail-page_&_:last-child]:mb-0 component:[.product-detail-page_&_p]:mt-[16px] component:[.product-detail-page_&_p]:mb-[16px]
  component:[.product-detail-page_&_ul]:mt-[16px] component:[.product-detail-page_&_ul]:mb-[16px] component:[.product-detail-page_&_ul]:pl-[24px]
  component:[.product-detail-page_&_ul]:[list-style:revert] component:[.product-detail-page_&_ol]:mt-[16px] component:[.product-detail-page_&_ol]:mb-[16px]
  component:[.product-detail-page_&_ol]:pl-[24px] component:[.product-detail-page_&_ol]:[list-style:revert] component:[.product-detail-page_&_blockquote]:mt-[16px]
  component:[.product-detail-page_&_blockquote]:mb-[16px] component:[.product-detail-page_&_a]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&_a]:underline-offset-[3px] component:[.product-detail-page_&_a]:[text-decoration-line:underline]
  component:[.product-detail-page_&_a]:[text-decoration-style:solid] component:[.product-detail-page_&_a]:[text-decoration-color:currentColor]
  component:[.product-detail-page_&_a]:[text-decoration-thickness:auto]
`} dangerouslySetInnerHTML={{ __html: content.html }} />
    </section>
  );
}
