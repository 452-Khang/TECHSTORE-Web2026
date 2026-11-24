import { useId, useState } from 'react';

export const ratingLabels = ['Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Tuyệt vời'];

export function ReviewStarIcon({ className = '' }) {
  return <svg className={(`pd-star-icon ${className}` || '') + " component:[.product-detail-page_&]:inline-block component:[.product-detail-page_&]:h-[1em] component:[.product-detail-page_&]:w-[1em] component:[.product-detail-page_&]:align-middle component:[.product-detail-page_.pd-review-star_>_&]:absolute component:[.product-detail-page_.pd-review-star_>_&]:top-[.15em] component:[.product-detail-page_.pd-review-star_>_&]:left-0 component:[.product-detail-page_.pd-review-star_>_span_&]:absolute component:[.product-detail-page_.pd-review-star_>_span_&]:top-[.15em] component:[.product-detail-page_.pd-review-star_>_span_&]:left-0 component:[.product-detail-page_.pd-review-star_>_span_&]:max-w-none component:[.product-detail-page_.pd-review-star_>_span_&]:[fill:currentColor] component:[.product-detail-page_.pd-review-distribution_&]:[fill:currentColor] component:[.product-detail-page_.pd-review-distribution_&]:text-[color:var(--pd-star)]"} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.2-5.7-3-5.7 3 1.1-6.2-4.5-4.4 6.3-.9L12 3Z" />
  </svg>;
}

function Star({ fill }) {
  return <span className={`
pd-review-star
  component:[.product-detail-page_&]:relative component:[.product-detail-page_&]:inline-block component:[.product-detail-page_&]:h-[1.3em]
  component:[.product-detail-page_&]:w-[1em] component:[.product-detail-page_&]:text-[length:22px] component:[.product-detail-page_&]:text-[color:var(--pd-star-empty)]
  component:[.product-detail-page_&]:[line-height:1.3] component:[.product-detail-page_&_>_span]:absolute component:[.product-detail-page_&_>_span]:top-0
  component:[.product-detail-page_&_>_span]:right-auto component:[.product-detail-page_&_>_span]:bottom-0 component:[.product-detail-page_&_>_span]:left-0
  component:[.product-detail-page_&_>_span]:[overflow:hidden] component:[.product-detail-page_&_>_span]:text-[color:var(--pd-star)]
  component:[.product-detail-page_.pd-review-summary-link_&]:text-[length:16px]
  component:[.product-detail-page_.pd-review-rating-options_input:focus-visible_+_&]:[outline:2px_solid_var(--pd-brand)]
  component:[.product-detail-page_.pd-review-rating-options_input:focus-visible_+_&]:[outline-offset:4px]
  component:[.product-detail-page_.pd-review-rating-options_input:focus-visible_+_&]:[border-radius:4px]
  component:[.product-detail-page_.pd-review-rating-options_&]:text-[length:32px] component:[.product-detail-page_.pd-review-author_&]:text-[length:15px]
`} aria-hidden="true"><ReviewStarIcon />
    <span style={{ width: `${Math.max(0, Math.min(1, fill)) * 100}%` }}><ReviewStarIcon /></span>
  </span>;
}

export default function ReviewStars({ value, onChange, disabled, invalid }) {
  const id = useId();
  const [hovered, setHovered] = useState(0);
  if (!onChange) return <span className="pd-review-stars component:[.product-detail-page_&]:inline-flex component:[.product-detail-page_&]:align-middle component:[.product-detail-page_&]:[gap:3px]" role="img" aria-label={`${value.toFixed(1)} trên 5 sao`}>
    {[1, 2, 3, 4, 5].map((star) => <Star key={star} fill={value - star + 1} />)}
  </span>;

  return <fieldset className={`
pd-review-rating
  component:[.product-detail-page_&_legend]:text-[length:13px] component:[.product-detail-page_&_legend]:[line-height:22px]
  component:[.product-detail-page_&_legend]:[font-weight:600]
`} disabled={disabled} aria-invalid={invalid}
    aria-describedby={invalid ? 'pd-review-rating-error' : undefined}>
    <legend>Số sao <span aria-hidden="true">*</span></legend>
    <div className={`
pd-review-rating-options
  component:[.product-detail-page_&]:mt-[8px] component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-wrap
  component:[.product-detail-page_&]:items-center component:[.product-detail-page_&]:[gap:6px] component:[.product-detail-page_&_label]:grid
  component:[.product-detail-page_&_label]:h-[42px] component:[.product-detail-page_&_label]:w-[38px] component:[.product-detail-page_&_label]:[cursor:pointer]
  component:[.product-detail-page_&_label]:place-items-center component:[.product-detail-page_&_label]:[border-radius:6px]
  component:max-767:[.product-detail-page_&]:[gap:2px] component:max-767:[.product-detail-page_&_label]:w-[36px]
`} onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => <label key={star} onMouseEnter={() => setHovered(star)}>
        <input className={`
detail-visually-hidden
  component:[.product-detail-page_&]:absolute component:[.product-detail-page_&]:h-[1px] component:[.product-detail-page_&]:w-[1px]
  component:[.product-detail-page_&]:[overflow:hidden] component:[.product-detail-page_&]:whitespace-nowrap component:[.product-detail-page_&]:[clip-path:inset(50%)]
  component:[.product-detail-page_&]:[clip:rect(0,_0,_0,_0)] component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:absolute
  component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:h-[1px] component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:w-[1px]
  component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:[overflow:hidden]
  component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:[clip-path:inset(50%)]
`} type="radio" name={id} value={star}
          checked={value === star} onChange={() => onChange(star)} aria-label={`${star} sao · ${ratingLabels[star - 1]}`} />
        <Star fill={(hovered || value) >= star ? 1 : 0} />
      </label>)}
      <span className="pd-review-rating-label component:[.product-detail-page_&]:ml-[8px] component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]">{ratingLabels[(hovered || value) - 1] ?? 'Chọn số sao'}</span>
    </div>
  </fieldset>;
}
