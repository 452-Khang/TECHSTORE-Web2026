import ReviewStars from './ReviewStars.jsx';

const dateFormatter = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

export default function ProductReviewList({ reviews, highlightId, idPrefix = 'pd-review', listRef, visibleCount = Infinity,
  ownedReviewIds = [], pending = false, onEdit }) {
  return (<ul ref={listRef} data-visible-count={Math.min(visibleCount, reviews.length)} className="pd-review-list component:relative component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:[gap:14px]">{reviews.map((review, index) => <li key={review.id} id={`${idPrefix}-${review.id}`} aria-hidden={index >= visibleCount ? true : undefined} inert={index >= visibleCount} style={index >= visibleCount ? { position: 'absolute', visibility: 'hidden', top: 0, left: 0, right: 0, pointerEvents: 'none' } : undefined} tabIndex={-1} className={(`pd-review-card${highlightId === review.id ? ' pd-review-card-new' : ''}` || '') + " component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[scroll-margin-block:100px_140px] component:[.product-detail-page_&]:[transition:background-color_300ms_ease] component:[.product-detail-page_&]:[padding:20px] component:[.product-detail-page_&]:[border-radius:12px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[background:var(--pd-card)] component:[.product-detail-page_&_h5]:mt-[14px] component:[.product-detail-page_&_h5]:text-[length:14px] component:[.product-detail-page_&_h5]:[line-height:24px] component:[.product-detail-page_&_h5]:[font-weight:650] component:[.product-detail-page_&_h5]:[overflow-wrap:anywhere] component:[.product-detail-page_&:where(.pd-review-card-new)]:[background:var(--pd-zebra)] component:max-767:[.product-detail-page_&]:[padding:16px]"}>
        <div className={`
pd-review-author
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-wrap component:[.product-detail-page_&]:items-center
  component:[.product-detail-page_&]:[gap:12px] component:[.product-detail-page_&_>_div]:min-w-0
  component:[.product-detail-page_&_h4]:text-[length:14px] component:[.product-detail-page_&_h4]:[line-height:22px] component:[.product-detail-page_&_h4]:[font-weight:650]
  component:[.product-detail-page_&_h4]:[overflow-wrap:anywhere] component:[.product-detail-page_&_time]:text-[length:11px]
  component:[.product-detail-page_&_time]:text-[color:var(--pd-muted)]
`}>
          <span className={`
pd-review-avatar
  component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:h-[42px] component:[.product-detail-page_&]:w-[42px]
  component:[.product-detail-page_&]:shrink-[0] component:[.product-detail-page_&]:place-items-center component:[.product-detail-page_&]:text-[length:17px]
  component:[.product-detail-page_&]:text-[color:var(--pd-ink)] component:[.product-detail-page_&]:[font-weight:700] component:[.product-detail-page_&]:[border-radius:50%]
  component:[.product-detail-page_&]:[background:var(--pd-yellow)]
`} aria-hidden="true">{Array.from(review.name.trim())[0]?.toLocaleUpperCase('vi-VN')}</span>
          <div className="component:flex-[1]"><h4>{review.name}</h4><ReviewStars value={review.rating} />
            {ownedReviewIds.includes(review.id) && <span className="component:ml-[8px] component:inline-block component:text-[11px] component:font-semibold component:text-[color:var(--pd-brand)]">Đánh giá của bạn</span>}
          </div>
          <div className="pd-review-meta component:flex component:shrink-0 component:flex-col component:items-end component:gap-[6px]">
            <time dateTime={review.createdAt}>{dateFormatter.format(new Date(review.createdAt))}</time>
            {ownedReviewIds.includes(review.id) && <div className="pd-review-owner-actions component:text-[12px] component:font-semibold">
              <button type="button" className="pd-review-edit component:min-h-[36px] component:rounded-[8px] component:border component:border-[color:var(--pd-brand)] component:px-[12px] component:text-[color:var(--pd-brand)] component:disabled:cursor-not-allowed component:disabled:opacity-50"
                disabled={pending} onClick={() => onEdit(review)}>Sửa</button>
            </div>}
          </div>
        </div>
        <p className={`
pd-review-body
  component:[.product-detail-page_&]:mt-[10px] component:[.product-detail-page_&]:text-[length:14px] component:[.product-detail-page_&]:text-[color:var(--pd-ink)]
  component:[.product-detail-page_&]:[line-height:1.7] component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&]:[white-space:pre-line]
`}>{review.content}</p>
      </li>)}</ul>);
}
