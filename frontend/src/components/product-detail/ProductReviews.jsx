import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useAuthSession } from '../../services/authSession.js';
import ReviewStars, { ReviewStarIcon } from './ReviewStars.jsx';
import { cleanReviewText } from './reviewService.js';

import ReviewModal, { ReviewWriteIcon } from './ReviewModal.jsx';
import ProductReviewList from './ProductReviewList.jsx';
import { scrollToReviews } from './useProductReviews.js';

const previewHeight = 420;

function selectReviews(reviews, filter, sort) {
  const newest = (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt);
  return reviews.filter((item) => filter === null || item.rating === filter).sort((a, b) => {
    switch (sort) {
      case 'oldest': return -newest(a, b);
      case 'highest': return b.rating - a.rating || newest(a, b);
      case 'lowest': return a.rating - b.rating || newest(a, b);
      default: return newest(a, b);
    }
  });
}

export default function ProductReviews({ model, productName, reviewRequestKey }) {
  const session = useAuthSession();
  const accountName = session?.user?.fullName?.trim() ?? '';
  const [name, setName] = useState(accountName);
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState(null);
  const [sort, setSort] = useState('newest');
  const previewRef = useRef(null);
  const [previewCount, setPreviewCount] = useState(3);
  const [previewClipped, setPreviewClipped] = useState(false);
  const [allOpen, setAllOpen] = useState(false);
  const [allFilter, setAllFilter] = useState(null);
  const [allSort, setAllSort] = useState('newest');
  const [formOpen, setFormOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [deletingReview, setDeletingReview] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [highlightId, setHighlightId] = useState(null);
  const [highlightNewest, setHighlightNewest] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const handledReviewRequest = useRef(null);
  const canSubmit = editingReview ? (model.ownedReviewIds ?? []).includes(editingReview.id) : model.canReview;
  const dirty = editingReview
    ? rating !== editingReview.rating || cleanReviewText(content) !== cleanReviewText(editingReview.content)
    : rating > 0 || Boolean(content.trim());
  useEffect(() => {
    if (!highlightNewest) return;
    setHighlightId(model.reviews[0]?.id ?? null);
    setHighlightNewest(false);
  }, [highlightNewest, model.reviews]);
  useEffect(() => {
    if (!highlightId || formOpen) return;
    const card = document.getElementById(`pd-review-${highlightId}`);
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    const timer = window.setTimeout(() => setHighlightId(null), 2000);
    return () => window.clearTimeout(timer);
  }, [highlightId, formOpen]);
  useEffect(() => { setName(accountName); setErrors({}); }, [accountName]);
  useEffect(() => { if (!canSubmit) setFormOpen(false); }, [canSubmit]);
  useEffect(() => {
    if (deletingReview && !model.pending && !(model.ownedReviewIds ?? []).includes(deletingReview.id)) setDeletingReview(null);
  }, [deletingReview, model.pending, model.ownedReviewIds]);
  const total = model.totalCount;
  const average = model.averageRating ?? 0;
  const counts = [5, 4, 3, 2, 1].map((stars) => ({ stars, count: model.reviews.filter((item) => item.rating === stars).length }));
  const list = useMemo(() => selectReviews(model.reviews, filter, sort), [model.reviews, filter, sort]);
  const previewReviews = useMemo(() => list.slice(0, 3), [list]);
  const allReviews = useMemo(() => selectReviews(model.reviews, allFilter, allSort), [model.reviews, allFilter, allSort]);

  useLayoutEffect(() => {
    const element = previewRef.current;
    if (!element) {
      setPreviewCount(0);
      setPreviewClipped(false);
      return;
    }
    const measure = () => {
      const gap = parseFloat(getComputedStyle(element).rowGap) || 0;
      const cards = [...element.children];
      let usedHeight = 0;
      let count = 0;
      for (const card of cards) {
        const nextHeight = card.getBoundingClientRect().height + (count ? gap : 0);
        if (count && usedHeight + nextHeight > previewHeight) break;
        usedHeight += nextHeight;
        count++;
      }
      setPreviewCount(count);
      setPreviewClipped(Boolean(cards[0] && cards[0].getBoundingClientRect().height > previewHeight));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    [...element.children].forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [previewReviews, model.loading, model.error]);

  const startWriting = useCallback(() => {
    setEditingReview(null); setName(accountName); setRating(0); setContent('');
    setErrors({}); setSubmitError(''); setFormOpen(true);
  }, [accountName]);
  useEffect(() => {
    if (!reviewRequestKey || handledReviewRequest.current === reviewRequestKey
      || model.loading || model.eligibilityLoading || model.pending) return;
    handledReviewRequest.current = reviewRequestKey;
    if (model.canReview) startWriting();
    else scrollToReviews();
  }, [reviewRequestKey, model.loading, model.eligibilityLoading, model.pending, model.canReview, startWriting]);

  function startEditing(review) {
    setEditingReview(review); setName(accountName || review.name); setRating(review.rating); setContent(review.content);
    setErrors({}); setSubmitError(''); setFormOpen(true);
  }
  function startDeleting(review) {
    setDeletingReview(review); setDeleteError('');
  }
  async function confirmDelete() {
    if (!deletingReview || model.pending) return;
    setDeleteError('');
    try {
      await model.remove(deletingReview.id);
      setDeletingReview(null); setNotice('Đã xóa đánh giá của bạn.');
    } catch (error) { setDeleteError(error instanceof Error ? error.message : 'Chưa thể xóa đánh giá. Vui lòng thử lại.'); }
  }

  function validation() {
    const value = {};
    const author = cleanReviewText(accountName || name);
    const body = cleanReviewText(content);
    if (rating < 1 || rating > 5) value.rating = 'Vui lòng chọn số sao từ 1 đến 5.';
    if (!author) value.name = 'Vui lòng nhập họ tên.';
    else if (author.length > 100) value.name = 'Họ tên tối đa 100 ký tự.';
    if (body.length < 10) value.content = 'Vui lòng viết ít nhất 10 ký tự sau khi bỏ khoảng trắng thừa.';
    else if (body.length > 500) value.content = 'Nội dung tối đa 500 ký tự.';
    return value;
  }
  function validateField(field) {
    setErrors((current) => ({ ...current, [field]: validation()[field] }));
  }
  async function send(event) {
    event.preventDefault();
    if (model.pending || !canSubmit) return;
    const nextErrors = validation();
    setErrors(nextErrors); setNotice(''); setSubmitError('');
    if (Object.keys(nextErrors).length) {
      event.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      // Focus the first invalid field after React renders its error state.
      requestAnimationFrame(() => document.querySelector('#pd-review-form [aria-invalid="true"] input, #pd-review-form input[aria-invalid="true"], #pd-review-form textarea[aria-invalid="true"]')?.focus());
      return;
    }
    try {
      if (editingReview) await model.update(editingReview.id, { rating, content });
      else await model.submit({ rating, content });
      setName(accountName); setRating(0); setContent(''); setErrors({});
      setSort('newest'); setFilter(null);
      setNotice(editingReview ? 'Đã cập nhật đánh giá của bạn.' : 'Cảm ơn bạn! Đánh giá đã được lưu thành công.');
      if (!editingReview) setHighlightNewest(true);
      setFormOpen(false);
    } catch (error) { setSubmitError(error instanceof Error ? error.message : 'Chưa thể lưu đánh giá. Vui lòng thử lại.'); }
  }

  return <section id="danh-gia" className={`
detail-section pd-reviews
  component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[scroll-margin-top:100px]
  component:[.product-detail-page_&]:[padding:clamp(18px,_2.5vw,_28px)] component:[.product-detail-page_&]:[border-radius:12px]
  component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:[.product-detail-page_&_h2]:relative component:[.product-detail-page_&_h2]:pl-[16px] component:[.product-detail-page_&_h2]:text-[length:clamp(19px,_2vw,_23px)]
  component:[.product-detail-page_&_h2]:text-[color:var(--pd-ink)] component:[.product-detail-page_&_h2]:[line-height:1.4]
  component:[.product-detail-page_&_h2]:[font-weight:700] component:[.product-detail-page_&_h2]:[--tw-tracking:-.4px] component:[.product-detail-page_&_h2]:tracking-[-.4px]
  component:[.product-detail-page_&_h2]:[margin:0_0_20px_0] component:[.product-detail-page_&_h2::before]:absolute component:[.product-detail-page_&_h2::before]:top-[3px]
  component:[.product-detail-page_&_h2::before]:bottom-[3px] component:[.product-detail-page_&_h2::before]:left-0 component:[.product-detail-page_&_h2::before]:w-[4px]
  component:[.product-detail-page_&_h2::before]:[content:''] component:[.product-detail-page_&_h2::before]:[border-radius:4px]
  component:[.product-detail-page_&_h2::before]:[background:var(--pd-yellow)] component:max-479:[.product-detail-page_&]:[padding:18px_14px_18px_14px]
  component:max-479:[.product-detail-page_&]:[border-radius:12px]
`} aria-labelledby="pd-reviews-title" aria-busy={model.loading}>
    <h2 id="pd-reviews-title">Đánh giá sản phẩm</h2>
    <p className={`
pd-review-local-note
  component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)] component:[.product-detail-page_&]:[line-height:20px]
  component:[.product-detail-page_&]:[margin:-8px_0_24px_0]
`}>{model.eligibilityMessage}</p>
    <p className={`
pd-review-notice
  component:[.product-detail-page_&:empty]:hidden component:[.product-detail-page_&]:mt-[14px] component:[.product-detail-page_&]:mb-[14px]
  component:[.product-detail-page_&]:[border-top-width:1px] component:[.product-detail-page_&]:[border-top-color:var(--pd-border)]
  component:[.product-detail-page_&]:[border-right-width:1px] component:[.product-detail-page_&]:[border-right-color:var(--pd-border)]
  component:[.product-detail-page_&]:[border-bottom-width:1px] component:[.product-detail-page_&]:[border-bottom-color:var(--pd-border)]
  component:[.product-detail-page_&]:[border-left-width:3px] component:[.product-detail-page_&]:[border-left-color:var(--pd-green)]
  component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:text-[color:var(--pd-ink)] component:[.product-detail-page_&]:[line-height:22px]
  component:[.product-detail-page_&]:[padding:12px] component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border-style:solid]
  component:[.product-detail-page_&]:[background:var(--pd-card)]
`} role="status" aria-live="polite">{notice}</p>
    {model.error && <div className={`
pd-review-alert
  component:[.product-detail-page_&]:mb-[20px] component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-wrap
  component:[.product-detail-page_&]:items-center component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:text-[color:var(--pd-amber)]
  component:[.product-detail-page_&]:[line-height:22px] component:[.product-detail-page_&]:[padding:14px] component:[.product-detail-page_&]:[border-radius:10px]
  component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[gap:12px]
  component:[.product-detail-page_&]:[background:var(--pd-card)] component:[.product-detail-page_&_button]:min-h-[36px]
  component:[.product-detail-page_&_button]:[padding:6px_12px_6px_12px] component:[.product-detail-page_&_button]:[border-radius:8px]
  component:[.product-detail-page_&_button]:[border:1px_solid_currentColor]
`} role="alert">{model.error}
      <button type="button" onClick={() => { void model.reload(); }}>Thử lại</button>
    </div>}
    <div className={`pd-review-layout component:grid component:items-start component:gap-[24px] ${total > 0 ? 'component:grid-cols-[minmax(0,_2fr)_minmax(0,_3fr)]' : 'component:grid-cols-[minmax(0,_1fr)]'} component:max-767:grid-cols-[minmax(0,_1fr)]`}>
    {model.loading ? <p role="status">Đang tải đánh giá…</p> : !model.error && <div className="pd-review-top component:min-w-0 component:order-1">
      <div className={`
pd-review-overview
  component:[.product-detail-page_&]:[align-self:start] component:[.product-detail-page_&]:text-center component:[.product-detail-page_&]:[padding:24px]
  component:[.product-detail-page_&]:[border-radius:12px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)]
  component:[.product-detail-page_&]:[background:var(--pd-surface)]
`}>
        {total > 0 ? <>
          <div className={`
pd-review-score
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:items-baseline component:[.product-detail-page_&]:justify-center
  component:[.product-detail-page_&]:[gap:6px] component:[.product-detail-page_&_strong]:text-[length:52px] component:[.product-detail-page_&_strong]:[line-height:1.2]
  component:[.product-detail-page_&_strong]:[font-weight:750] component:[.product-detail-page_&_strong]:[--tw-tracking:-2px]
  component:[.product-detail-page_&_strong]:tracking-[-2px] component:[.product-detail-page_&_>_span]:text-[length:13px]
  component:[.product-detail-page_&_>_span]:text-[color:var(--pd-muted)]
`}><strong>{average.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong><span>/5</span></div>
          <ReviewStars value={average} />
          <p className="pd-review-count component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)] component:[.product-detail-page_&]:mt-[8px]">Từ {total} đánh giá</p>
          <div className={`
pd-review-distribution
  component:[.product-detail-page_&]:mt-[24px] component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:[gap:5px]
  component:[.product-detail-page_&_button]:grid component:[.product-detail-page_&_button]:min-h-[40px]
  component:[.product-detail-page_&_button]:grid-cols-[40px_minmax(0,_1fr)_32px] component:[.product-detail-page_&_button]:items-center
  component:[.product-detail-page_&_button]:text-[length:13px] component:[.product-detail-page_&_button]:[padding:6px_10px_6px_10px]
  component:[.product-detail-page_&_button]:[border-radius:8px] component:[.product-detail-page_&_button]:[border:1px_solid_transparent]
  component:[.product-detail-page_&_button]:[gap:12px] component:[.product-detail-page_&_button:hover]:[border-color:var(--pd-brand)]
  component:[.product-detail-page_&_button:hover]:[background:var(--pd-surface)] component:[.product-detail-page_&_button[aria-pressed=true]]:[border-color:var(--pd-brand)]
  component:[.product-detail-page_&_button[aria-pressed=true]]:[background:var(--pd-surface)]
`} role="group" aria-label="Lọc đánh giá theo số sao">
            {counts.map(({ stars, count }) => <button type="button" key={stars} aria-pressed={filter === stars}
              aria-label={`${stars} sao: ${count} đánh giá${filter === stars ? ', bấm để bỏ lọc' : ''}`}
              onClick={() => { setFilter(filter === stars ? null : stars); }}>
              <span>{stars} <ReviewStarIcon /></span>
              <span className={`
pd-review-bar
  component:[.product-detail-page_&]:block component:[.product-detail-page_&]:h-[8px] component:[.product-detail-page_&]:[overflow:hidden]
  component:[.product-detail-page_&]:[border-radius:12px] component:[.product-detail-page_&]:[background:var(--pd-track)] component:[.product-detail-page_&_>_span]:block
  component:[.product-detail-page_&_>_span]:h-full component:[.product-detail-page_&_>_span]:[transition:width_180ms]
  component:[.product-detail-page_&_>_span]:[border-radius:inherit] component:[.product-detail-page_&_>_span]:[background:var(--pd-star)]
`} aria-hidden="true"><span style={{ width: `${count / total * 100}%` }} /></span>
              <span>{count}</span>
            </button>)}
          </div>
        </> : <div className={`
pd-review-empty
  component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:[justify-items:center] component:[.product-detail-page_&]:text-center
  component:[.product-detail-page_&]:[padding:20px_8px_20px_8px] component:[.product-detail-page_&]:[gap:12px] component:[.product-detail-page_&_h3]:text-[length:18px]
  component:[.product-detail-page_&_h3]:[line-height:26px] component:[.product-detail-page_&_h3]:[font-weight:700] component:[.product-detail-page_&_p]:text-[length:13px]
  component:[.product-detail-page_&_p]:text-[color:var(--pd-muted)] component:[.product-detail-page_&_p]:[line-height:22px]
`}>
          <ReviewStarIcon className={`
pd-review-empty-symbol
  component:[.product-detail-page_&]:text-[length:52px] component:[.product-detail-page_&]:text-[color:var(--pd-star-empty)]
  component:[.product-detail-page_&]:[line-height:1]
`} />
          <h3>Chưa có đánh giá nào</h3>
          <p>Hãy là người đầu tiên đánh giá sản phẩm này!</p>
        </div>}
        <button type="button" className={`
pd-review-write pd-review-secondary
  component:[.product-detail-page_&]:min-h-[44px] component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&]:[font-weight:600] component:[.product-detail-page_&]:inline-flex component:[.product-detail-page_&]:items-center
  component:[.product-detail-page_&]:mt-[20px] component:[.product-detail-page_&]:justify-center component:[.product-detail-page_&]:[padding:10px_18px_10px_18px]
  component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border:1.5px_solid_var(--pd-brand)]
  component:[.product-detail-page_&]:[gap:8px] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:[.product-detail-page_&:hover:enabled]:[background:var(--pd-surface)] component:[.product-detail-page_&:disabled]:[cursor:not-allowed]
  component:[.product-detail-page_&:disabled]:opacity-[.55] component:max-639:[.product-detail-page_&]:w-full
`} disabled={!model.canReview || model.loading || model.pending}
          aria-haspopup="dialog" aria-expanded={formOpen} aria-controls="pd-review-dialog"
          onClick={startWriting}>
          <ReviewWriteIcon />{model.submitted ? 'Bạn đã đánh giá sản phẩm này' : 'Viết đánh giá'}
        </button>
      </div>

    </div>}

    {total > 0 && <div className={`
pd-review-list-section
  component:min-w-0 component:order-2 component:max-767:pt-[24px] component:max-767:[border-top-width:1px]
  component:[.product-detail-page_&]:[border-top-style:solid] component:[.product-detail-page_&]:[border-top-color:var(--pd-border)]
`}>
      <div className={`
pd-review-list-heading
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-wrap component:[.product-detail-page_&]:items-center
  component:[.product-detail-page_&]:mb-[18px] component:[.product-detail-page_&]:justify-between component:[.product-detail-page_&]:[gap:16px]
  component:[.product-detail-page_&_h3]:text-[length:16px] component:[.product-detail-page_&_h3]:[font-weight:650]
  component:[.product-detail-page_&_h3_>_span]:text-[length:13px] component:[.product-detail-page_&_h3_>_span]:text-[color:var(--pd-muted)]
  component:[.product-detail-page_&_h3_>_span]:[font-weight:400] component:[.product-detail-page_&_label]:flex component:[.product-detail-page_&_label]:flex-wrap
  component:[.product-detail-page_&_label]:items-center component:[.product-detail-page_&_label]:text-[length:12px]
  component:[.product-detail-page_&_label]:text-[color:var(--pd-muted)] component:[.product-detail-page_&_label]:[gap:10px]
  component:[.product-detail-page_&_select]:min-h-[42px] component:[.product-detail-page_&_select]:max-w-full
  component:[.product-detail-page_&_select]:text-[color:var(--pd-ink)] component:[.product-detail-page_&_select]:[padding:8px_12px_8px_12px]
  component:[.product-detail-page_&_select]:[border-radius:8px] component:[.product-detail-page_&_select]:[border:1px_solid_var(--pd-border)]
  component:[.product-detail-page_&_select]:[background:var(--pd-card)]
`}>
        <h3>{filter ? `Đánh giá ${filter} sao` : 'Đánh giá khách hàng'} <span>({list.length})</span></h3>
        <label>Sắp xếp
          <select value={sort} onChange={(event) => { setSort(event.target.value); }}>
            <option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option>
            <option value="highest">Sao cao nhất</option><option value="lowest">Sao thấp nhất</option>
          </select>
        </label>
      </div>
      {filter !== null && <button type="button" className={`
pd-review-clear
  component:[.product-detail-page_&]:mb-[14px] component:[.product-detail-page_&]:min-h-[36px] component:[.product-detail-page_&]:text-[length:12px]
  component:[.product-detail-page_&]:text-[color:var(--pd-brand)] component:[.product-detail-page_&]:underline-offset-[3px]
  component:[.product-detail-page_&]:[text-decoration-line:underline] component:[.product-detail-page_&]:[text-decoration-style:solid]
  component:[.product-detail-page_&]:[text-decoration-color:currentColor] component:[.product-detail-page_&]:[text-decoration-thickness:auto]
`} onClick={() => { setFilter(null); }}>Xóa bộ lọc</button>}
      {list.length ? <div className="pd-review-preview component:relative component:max-h-[420px] component:overflow-hidden">
        <ProductReviewList reviews={previewReviews} highlightId={highlightId} listRef={previewRef} visibleCount={previewCount}
          ownedReviewIds={model.ownedReviewIds} pending={model.pending} onEdit={startEditing} />
        {previewClipped && <div aria-hidden="true" className="component:pointer-events-none component:absolute component:inset-x-0 component:bottom-0 component:h-[40px] component:bg-[linear-gradient(transparent,var(--pd-card))]" />}
      </div> : <div className={`
pd-review-empty
  component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:[justify-items:center] component:[.product-detail-page_&]:text-center
  component:[.product-detail-page_&]:[padding:20px_8px_20px_8px] component:[.product-detail-page_&]:[gap:12px] component:[.product-detail-page_&_h3]:text-[length:18px]
  component:[.product-detail-page_&_h3]:[line-height:26px] component:[.product-detail-page_&_h3]:[font-weight:700] component:[.product-detail-page_&_p]:text-[length:13px]
  component:[.product-detail-page_&_p]:text-[color:var(--pd-muted)] component:[.product-detail-page_&_p]:[line-height:22px]
`}><p>Chưa có đánh giá phù hợp với bộ lọc này.</p>
        <button type="button" className={`
pd-review-secondary
  component:[.product-detail-page_&]:min-h-[44px] component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&]:[font-weight:600] component:[.product-detail-page_&]:[padding:10px_18px_10px_18px]
  component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-brand)]
  component:[.product-detail-page_&]:[background:var(--pd-card)] component:[.product-detail-page_&:hover:enabled]:[background:var(--pd-surface)]
  component:[.product-detail-page_&:disabled]:[cursor:not-allowed] component:[.product-detail-page_&:disabled]:opacity-[.55]
`} onClick={() => { setFilter(null); }}>Xóa bộ lọc</button>
      </div>}
      {(total > previewCount || previewClipped) && <button type="button" className={`
pd-review-load-more
  component:[.product-detail-page_&]:min-h-[44px] component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&]:[font-weight:600] component:[.product-detail-page_&]:block component:[.product-detail-page_&]:[padding:10px_18px_10px_18px]
  component:[.product-detail-page_&]:[margin:20px_auto_0_auto] component:[.product-detail-page_&]:[border-radius:10px]
  component:[.product-detail-page_&]:[border:1px_solid_var(--pd-brand)] component:[.product-detail-page_&]:[background:var(--pd-card)]
`} aria-haspopup="dialog" aria-expanded={allOpen} aria-controls="pd-all-reviews-dialog"
        onClick={() => { setAllFilter(null); setAllSort(sort); setAllOpen(true); }}>Xem tất cả đánh giá ({total})</button>}
    </div>}
    </div>
    <ReviewModal id="pd-all-reviews-dialog" title="Tất cả đánh giá" open={allOpen} productName={productName}
      onClose={() => setAllOpen(false)}>
      {() => <div className="pd-all-reviews-content component:min-h-0 component:overflow-y-auto component:p-[24px] component:max-639:p-[16px]">
        <div className="component:mb-[20px] component:flex component:flex-wrap component:items-center component:gap-[16px] component:text-[13px]">
          <label className="component:flex component:items-center component:gap-[8px]">Số sao
            <select aria-label="Lọc tất cả đánh giá theo số sao" value={allFilter ?? ''}
              className="component:min-h-[42px] component:rounded-[8px] component:border component:border-[color:var(--pd-border)] component:bg-[color:var(--pd-card)] component:px-[12px]"
              onChange={(event) => setAllFilter(event.target.value ? Number(event.target.value) : null)}>
              <option value="">Tất cả</option>
              {[5, 4, 3, 2, 1].map((stars) => <option key={stars} value={stars}>{stars} sao</option>)}
            </select>
          </label>
          <label className="component:flex component:items-center component:gap-[8px]">Sắp xếp
            <select aria-label="Sắp xếp tất cả đánh giá" value={allSort}
              className="component:min-h-[42px] component:rounded-[8px] component:border component:border-[color:var(--pd-border)] component:bg-[color:var(--pd-card)] component:px-[12px]"
              onChange={(event) => setAllSort(event.target.value)}>
              <option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option>
              <option value="highest">Sao cao nhất</option><option value="lowest">Sao thấp nhất</option>
            </select>
          </label>
          <p className="component:text-[color:var(--pd-muted)]">{allReviews.length} đánh giá</p>
        </div>
        {notice && <p role="status" className="component:mb-[16px] component:text-[13px] component:text-[color:var(--pd-green-text)]">{notice}</p>}
        {allReviews.length ? <ProductReviewList reviews={allReviews} idPrefix="pd-all-review"
          ownedReviewIds={model.ownedReviewIds} pending={model.pending} onEdit={startEditing} />
          : <p className="component:py-[20px] component:text-center component:text-[14px] component:text-[color:var(--pd-muted)]">Chưa có đánh giá phù hợp với bộ lọc này.</p>}
      </div>}
    </ReviewModal>
    <ReviewModal id="pd-delete-review-dialog" title="Xóa đánh giá?" open={Boolean(deletingReview)}
      productName={productName} pending={model.pending} onClose={() => setDeletingReview(null)}>
      {() => <div className="component:p-[24px] component:max-639:p-[16px] component:text-[14px] component:leading-[24px]">
        <p>Bạn có muốn xóa đánh giá này không?</p>
        <p role="alert" className="component:mt-[12px] component:text-[color:var(--pd-error)] component:empty:hidden">{deleteError}</p>
        <div className="component:mt-[20px] component:flex component:justify-end component:gap-[12px]">
          <button type="button" className="component:min-h-[44px] component:rounded-[10px] component:border component:border-[color:var(--pd-border)] component:px-[18px]"
            disabled={model.pending} onClick={() => setDeletingReview(null)}>Hủy</button>
          <button type="button" className="pd-review-confirm-delete component:min-h-[44px] component:rounded-[10px] component:bg-[color:var(--pd-red)] component:px-[18px] component:text-white component:disabled:opacity-50"
            disabled={model.pending} onClick={() => { void confirmDelete(); }}>{model.pending ? 'Đang xóa…' : 'Xóa đánh giá'}</button>
        </div>
      </div>}
    </ReviewModal>
    <ReviewModal open={formOpen} title={editingReview ? 'Sửa đánh giá của bạn' : 'Viết đánh giá của bạn'} productName={productName} dirty={dirty} pending={model.pending}
      onClose={() => setFormOpen(false)} onDiscard={() => {
        setName(accountName); setRating(0); setContent(''); setErrors({}); setSubmitError(''); setFormOpen(false);
      }}>
      {(requestClose) => (
        <form id="pd-review-form" className={`
pd-review-form
  component:[.product-detail-page_&_>_h3]:text-[length:18px] component:[.product-detail-page_&_>_h3]:[line-height:26px]
  component:[.product-detail-page_&_>_h3]:[font-weight:700] component:[.product-detail-page_&_>_p]:text-[length:13px]
  component:[.product-detail-page_&_>_p]:text-[color:var(--pd-muted)] component:[.product-detail-page_&_>_p]:[line-height:22px]
  component:[.product-detail-page_&_>_p]:mt-[6px] component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_.pd-review-modal_&]:flex
  component:[.product-detail-page_.pd-review-modal_&]:min-h-0 component:[.product-detail-page_.pd-review-modal_&]:flex-col
  component:[.product-detail-page_.pd-review-modal_&]:[overflow:hidden] component:[.product-detail-page_.pd-review-modal_&]:[padding:16px_24px_0_24px]
  component:[.product-detail-page_.pd-review-modal_&_>_p]:shrink-[0] component:max-639:[.product-detail-page_.pd-review-modal_&]:pl-[12px]
  component:max-639:[.product-detail-page_.pd-review-modal_&]:pr-[12px]
`} noValidate onSubmit={(event) => { void send(event); }}>

        <p>Cảm nhận của bạn giúp mọi người lựa chọn tốt hơn.</p>
        <fieldset className={`
pd-review-fields
  component:[.product-detail-page_&]:mt-[20px] component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:min-w-0
  component:[.product-detail-page_&]:[gap:10px] component:[.product-detail-page_&_>_label]:text-[length:13px] component:[.product-detail-page_&_>_label]:[line-height:22px]
  component:[.product-detail-page_&_>_label]:[font-weight:600] component:[.product-detail-page_&_>_label]:mt-[6px] component:[.product-detail-page_&_>_input]:min-h-[44px]
  component:[.product-detail-page_&_>_input]:w-full component:[.product-detail-page_&_>_input]:min-w-0 component:[.product-detail-page_&_>_input]:text-[length:14px]
  component:[.product-detail-page_&_>_input]:text-[color:var(--pd-ink)] component:[.product-detail-page_&_>_input]:[line-height:22px]
  component:[.product-detail-page_&_>_input]:[padding:11px_12px_11px_12px] component:[.product-detail-page_&_>_input]:[border-radius:10px]
  component:[.product-detail-page_&_>_input]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&_>_input]:[background:var(--pd-card)]
  component:[.product-detail-page_&_>_textarea]:min-h-[120px] component:[.product-detail-page_&_>_textarea]:w-full component:[.product-detail-page_&_>_textarea]:min-w-0
  component:[.product-detail-page_&_>_textarea]:text-[length:14px] component:[.product-detail-page_&_>_textarea]:text-[color:var(--pd-ink)]
  component:[.product-detail-page_&_>_textarea]:[line-height:22px] component:[.product-detail-page_&_>_textarea]:[resize:vertical]
  component:[.product-detail-page_&_>_textarea]:[padding:11px_12px_11px_12px] component:[.product-detail-page_&_>_textarea]:[border-radius:10px]
  component:[.product-detail-page_&_>_textarea]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&_>_textarea]:[background:var(--pd-card)]
  component:[.product-detail-page_&_>_input[readonly]]:text-[color:var(--pd-muted)] component:[.product-detail-page_&_>_input[readonly]]:[background:var(--pd-surface)]
  component:[.product-detail-page_&_[aria-invalid=true]]:[border-color:var(--pd-red)] component:[.product-detail-page_&:disabled]:opacity-[.65]
  component:[.product-detail-page_&:disabled_button]:[cursor:not-allowed] component:[.product-detail-page_.pd-review-modal_&]:min-h-0
  component:[.product-detail-page_.pd-review-modal_&]:[scrollbar-width:thin] component:[.product-detail-page_.pd-review-modal_&]:[overflow-y:auto]
  component:[.product-detail-page_.pd-review-modal_&]:[overscroll-behavior:contain] component:[.product-detail-page_.pd-review-modal_&]:[padding:4px_4px_8px_4px]
  component:max-767:[.product-detail-page_&_>_input]:text-[length:16px] component:max-767:[.product-detail-page_&_>_textarea]:text-[length:16px]
`} disabled={model.pending || !canSubmit || Boolean(model.error)}>
          <legend className={`
detail-visually-hidden
  component:[.product-detail-page_&]:absolute component:[.product-detail-page_&]:h-[1px] component:[.product-detail-page_&]:w-[1px]
  component:[.product-detail-page_&]:[overflow:hidden] component:[.product-detail-page_&]:whitespace-nowrap component:[.product-detail-page_&]:[clip-path:inset(50%)]
  component:[.product-detail-page_&]:[clip:rect(0,_0,_0,_0)] component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:absolute
  component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:h-[1px] component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:w-[1px]
  component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:[overflow:hidden]
  component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:[clip-path:inset(50%)]
`}>Nội dung đánh giá</legend>
          <ReviewStars value={rating} invalid={Boolean(errors.rating)} onChange={(value) => { setRating(value); setErrors((current) => ({ ...current, rating: undefined })); }} />
          {errors.rating && <p className={`
pd-review-field-error
  component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-error)] component:[.product-detail-page_&]:[line-height:20px]
  component:[.product-detail-page_&:empty]:hidden
`} id="pd-review-rating-error">{errors.rating}</p>}
          <label htmlFor="pd-review-name">Họ tên <span aria-hidden="true">*</span></label>
          <input id="pd-review-name" autoComplete="name" required maxLength={100} value={accountName || name}
            readOnly aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'pd-review-name-error' : undefined}
            onChange={(event) => setName(event.target.value)} onBlur={() => validateField('name')} />
          {errors.name && <p className={`
pd-review-field-error
  component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-error)] component:[.product-detail-page_&]:[line-height:20px]
  component:[.product-detail-page_&:empty]:hidden
`} id="pd-review-name-error">{errors.name}</p>}
          <label htmlFor="pd-review-content">Nội dung đánh giá <span aria-hidden="true">*</span></label>
          <textarea id="pd-review-content" required minLength={10} maxLength={500} rows={4} value={content}
            placeholder="Bạn thích điều gì ở sản phẩm? Hãy chia sẻ trải nghiệm sử dụng…"
            aria-invalid={Boolean(errors.content)} aria-describedby={`pd-review-counter${errors.content ? ' pd-review-content-error' : ''}`}
            onChange={(event) => setContent(event.target.value)} onBlur={() => validateField('content')} />
          <div className={`
pd-review-counter
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-wrap component:[.product-detail-page_&]:justify-between
  component:[.product-detail-page_&]:text-[length:11px] component:[.product-detail-page_&]:text-[color:var(--pd-muted)] component:[.product-detail-page_&]:[line-height:18px]
  component:[.product-detail-page_&]:[gap:8px]
`} id="pd-review-counter">Tối thiểu 10 ký tự <span>{content.length}/500</span></div>
          {errors.content && <p className={`
pd-review-field-error
  component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-error)] component:[.product-detail-page_&]:[line-height:20px]
  component:[.product-detail-page_&:empty]:hidden
`} id="pd-review-content-error">{errors.content}</p>}

        </fieldset>
        <p className={`
pd-review-field-error pd-review-submit-error
  component:[.product-detail-page_&]:text-[length:12px] component:[.product-detail-page_&]:text-[color:var(--pd-error)] component:[.product-detail-page_&]:[line-height:20px]
  component:[.product-detail-page_&]:pt-[8px] component:[.product-detail-page_&]:pb-[8px] component:[.product-detail-page_&:empty]:hidden
`} role="alert">{submitError || model.error || ''}</p>
        <div className={`
pd-review-modal-actions
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:shrink-[0] component:[.product-detail-page_&]:justify-end
  component:[.product-detail-page_&]:pt-[16px] component:[.product-detail-page_&]:pb-[16px] component:[.product-detail-page_&]:[border-top-width:1px]
  component:[.product-detail-page_&]:[border-top-style:solid] component:[.product-detail-page_&]:[border-top-color:var(--pd-border)]
  component:[.product-detail-page_&]:[gap:12px] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:max-639:[.product-detail-page_&]:pb-[max(16px,_env(safe-area-inset-bottom))] component:max-639:[.product-detail-page_&_>_button]:flex-[1]
`}>
          {editingReview && <button type="button"
            className="pd-review-delete component:mr-auto component:min-h-[44px] component:rounded-[10px] component:border component:border-[color:var(--pd-red)] component:px-[18px] component:text-[13px] component:font-semibold component:text-[color:var(--pd-red)] component:disabled:cursor-not-allowed component:disabled:opacity-50"
            disabled={model.pending || !canSubmit} onClick={() => startDeleting(editingReview)}>Xóa</button>}
          <button type="button" className={`
pd-review-secondary
  component:[.product-detail-page_&]:min-h-[44px] component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&]:[font-weight:600] component:[.product-detail-page_&]:[padding:10px_18px_10px_18px]
  component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-brand)]
  component:[.product-detail-page_&]:[background:var(--pd-card)] component:[.product-detail-page_&:hover:enabled]:[background:var(--pd-surface)]
  component:[.product-detail-page_&:disabled]:[cursor:not-allowed] component:[.product-detail-page_&:disabled]:opacity-[.55]
`} disabled={model.pending} onClick={requestClose}>Hủy</button>
          <button className={`
pd-review-submit
  component:[.product-detail-page_&]:mt-[8px] component:[.product-detail-page_&]:min-h-[46px] component:[.product-detail-page_&]:text-[length:14px]
  component:[.product-detail-page_&]:text-[color:var(--pd-card)] component:[.product-detail-page_&]:[line-height:20px] component:[.product-detail-page_&]:[font-weight:650]
  component:[.product-detail-page_&]:[transition:background_180ms,_transform_180ms] component:[.product-detail-page_&]:[padding:12px_20px_12px_20px]
  component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border:2px_solid_var(--pd-brand)]
  component:[.product-detail-page_&]:[background:var(--pd-brand)] component:[.product-detail-page_&:hover:enabled]:[transform:translateY(-1px)]
  component:[.product-detail-page_&:hover:enabled]:[border-color:var(--pd-brand)] component:[.product-detail-page_&:hover:enabled]:[background:var(--pd-brand-hover)]
  component:[.product-detail-page_&:disabled]:[cursor:not-allowed] component:[.product-detail-page_&:disabled]:opacity-[.55]
  component:[.product-detail-page_.pd-review-modal-actions_&]:mt-0
`} type="submit" disabled={model.pending || !canSubmit || Boolean(model.error)}>{model.pending ? 'Đang lưu…' : editingReview ? 'Lưu thay đổi' : 'Gửi đánh giá'}</button>
        </div>
        </form>
      )}
    </ReviewModal>
  </section>;
}
