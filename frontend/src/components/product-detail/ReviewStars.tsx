import { useId, useState } from 'react';

export const ratingLabels = ['Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Tuyệt vời'];

export function ReviewStarIcon({ className = '' }: { className?: string }) {
  return <svg className={`pd-star-icon ${className}`} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.2-5.7-3-5.7 3 1.1-6.2-4.5-4.4 6.3-.9L12 3Z" />
  </svg>;
}

function Star({ fill }: { fill: number }) {
  return <span className="pd-review-star" aria-hidden="true"><ReviewStarIcon />
    <span style={{ width: `${Math.max(0, Math.min(1, fill)) * 100}%` }}><ReviewStarIcon /></span>
  </span>;
}

type Props = { value: number; onChange?: (value: number) => void; disabled?: boolean; invalid?: boolean };
export default function ReviewStars({ value, onChange, disabled, invalid }: Props) {
  const id = useId();
  const [hovered, setHovered] = useState(0);
  if (!onChange) return <span className="pd-review-stars" role="img" aria-label={`${value.toFixed(1)} trên 5 sao`}>
    {[1, 2, 3, 4, 5].map((star) => <Star key={star} fill={value - star + 1} />)}
  </span>;

  return <fieldset className="pd-review-rating" disabled={disabled} aria-invalid={invalid}
    aria-describedby={invalid ? 'pd-review-rating-error' : undefined}>
    <legend>Số sao <span aria-hidden="true">*</span></legend>
    <div className="pd-review-rating-options" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => <label key={star} onMouseEnter={() => setHovered(star)}>
        <input className="detail-visually-hidden" type="radio" name={id} value={star}
          checked={value === star} onChange={() => onChange(star)} aria-label={`${star} sao · ${ratingLabels[star - 1]}`} />
        <Star fill={(hovered || value) >= star ? 1 : 0} />
      </label>)}
      <span className="pd-review-rating-label">{ratingLabels[(hovered || value) - 1] ?? 'Chọn số sao'}</span>
    </div>
  </fieldset>;
}
