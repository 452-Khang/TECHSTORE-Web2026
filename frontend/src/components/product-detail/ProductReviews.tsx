import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuthSession } from '../../services/authSession.js';
import ReviewStars, { ReviewStarIcon } from './ReviewStars.js';
import { cleanReviewText } from './reviewService.js';
import type { ProductReview, ReviewDraft } from './reviewService.js';
import ReviewModal, { ReviewWriteIcon } from './ReviewModal.js';
import type { ProductReviewsModel } from './useProductReviews.js';

type Errors = Partial<Record<keyof ReviewDraft, string>>;
type Sort = 'newest' | 'oldest' | 'highest' | 'lowest' | 'helpful';
const dateFormatter = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

export default function ProductReviews({ model, productName }: { model: ProductReviewsModel; productName: string }) {
  const session = useAuthSession();
  const accountName: string = session?.user?.fullName?.trim() ?? '';
  const [name, setName] = useState(accountName);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [filter, setFilter] = useState<number | null>(null);
  const [sort, setSort] = useState<Sort>('newest');
  const [limit, setLimit] = useState(5);
  const [formOpen, setFormOpen] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [highlightNewest, setHighlightNewest] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const dirty = rating > 0 || Boolean(title.trim() || content.trim() || (!accountName && name.trim()));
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
  const total = model.reviews.length;
  const average = total ? model.reviews.reduce((sum, item) => sum + item.rating, 0) / total : 0;
  const counts = [5, 4, 3, 2, 1].map((stars) => ({ stars, count: model.reviews.filter((item) => item.rating === stars).length }));
  const list = useMemo(() => {
    const items = model.reviews.filter((item) => filter === null || item.rating === filter);
    const newest = (a: ProductReview, b: ProductReview) => Date.parse(b.createdAt) - Date.parse(a.createdAt);
    return items.sort((a, b) => {
      switch (sort) {
        case 'oldest': return -newest(a, b);
        case 'highest': return b.rating - a.rating || newest(a, b);
        case 'lowest': return a.rating - b.rating || newest(a, b);
        case 'helpful': return b.helpfulCount - a.helpfulCount || newest(a, b);
        default: return newest(a, b);
      }
    });
  }, [model.reviews, filter, sort]);

  function validation(): Errors {
    const value: Errors = {};
    const author = cleanReviewText(accountName || name);
    const body = cleanReviewText(content);
    if (rating < 1 || rating > 5) value.rating = 'Vui lòng chọn số sao từ 1 đến 5.';
    if (!author) value.name = 'Vui lòng nhập họ tên.';
    else if (author.length > 80) value.name = 'Họ tên tối đa 80 ký tự.';
    if (cleanReviewText(title).length > 120) value.title = 'Tiêu đề tối đa 120 ký tự.';
    if (body.length < 10) value.content = 'Vui lòng viết ít nhất 10 ký tự sau khi bỏ khoảng trắng thừa.';
    else if (body.length > 500) value.content = 'Nội dung tối đa 500 ký tự.';
    return value;
  }
  function validateField(field: keyof ReviewDraft) {
    setErrors((current) => ({ ...current, [field]: validation()[field] }));
  }
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (model.pending || model.submitted) return;
    const nextErrors = validation();
    setErrors(nextErrors); setNotice(''); setSubmitError('');
    if (Object.keys(nextErrors).length) {
      event.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      // Focus the first invalid field after React renders its error state.
      requestAnimationFrame(() => document.querySelector<HTMLElement>('#pd-review-form [aria-invalid="true"] input, #pd-review-form input[aria-invalid="true"], #pd-review-form textarea[aria-invalid="true"]')?.focus());
      return;
    }
    try {
      await model.submit({ name: accountName || name, rating, title, content });
      setName(accountName); setRating(0); setTitle(''); setContent(''); setErrors({});
      setSort('newest'); setFilter(null); setLimit(5);
      setNotice('Cảm ơn bạn! Đánh giá đã được lưu thành công.');
      setHighlightNewest(true);
      setFormOpen(false);
    } catch (error) { setSubmitError(error instanceof Error ? error.message : 'Chưa thể lưu đánh giá. Vui lòng thử lại.'); }
  }
  async function helpful(id: string) {
    setActionError('');
    try { await model.helpful(id); }
    catch (error) { setActionError(error instanceof Error ? error.message : 'Chưa thể lưu lượt hữu ích.'); }
  }

  return <section id="danh-gia" className="detail-section pd-reviews" aria-labelledby="pd-reviews-title" aria-busy={model.loading}>
    <h2 id="pd-reviews-title">Đánh giá sản phẩm</h2>
    <p className="pd-review-local-note">Đánh giá được lưu trên trình duyệt này.</p>
    <p className="pd-review-notice" role="status" aria-live="polite">{notice}</p>
    {model.error && <div className="pd-review-alert" role="alert">{model.error}
      <button type="button" onClick={() => { void model.reload(); }}>Thử lại</button>
    </div>}
    {model.loading ? <p role="status">Đang tải đánh giá…</p> : <div className="pd-review-top">
      <div className="pd-review-overview">
        {total > 0 ? <>
          <div className="pd-review-score"><strong>{average.toFixed(1)}</strong><span>/5</span></div>
          <ReviewStars value={average} />
          <p className="pd-review-count">Từ {total} đánh giá</p>
          <div className="pd-review-distribution" role="group" aria-label="Lọc đánh giá theo số sao">
            {counts.map(({ stars, count }) => <button type="button" key={stars} aria-pressed={filter === stars}
              aria-label={`${stars} sao: ${count} đánh giá${filter === stars ? ', bấm để bỏ lọc' : ''}`}
              onClick={() => { setFilter(filter === stars ? null : stars); setLimit(5); }}>
              <span>{stars} <ReviewStarIcon /></span>
              <span className="pd-review-bar" aria-hidden="true"><span style={{ width: `${count / total * 100}%` }} /></span>
              <span>{count}</span>
            </button>)}
          </div>
        </> : <div className="pd-review-empty">
          <ReviewStarIcon className="pd-review-empty-symbol" />
          <h3>Chưa có đánh giá nào</h3>
          <p>Hãy là người đầu tiên đánh giá sản phẩm này!</p>
        </div>}
        <button type="button" className="pd-review-write pd-review-secondary" disabled={model.submitted || model.loading}
          aria-haspopup="dialog" aria-expanded={formOpen} aria-controls="pd-review-dialog"
          onClick={() => { setSubmitError(''); setFormOpen(true); }}>
          <ReviewWriteIcon />{model.submitted ? 'Bạn đã đánh giá sản phẩm này' : 'Viết đánh giá'}
        </button>
      </div>

    </div>}
    <p className="pd-review-field-error" role="alert">{actionError}</p>

    {total > 0 && <div className="pd-review-list-section">
      <div className="pd-review-list-heading">
        <h3>{filter ? `Đánh giá ${filter} sao` : 'Tất cả đánh giá'} <span>({list.length})</span></h3>
        <label>Sắp xếp
          <select value={sort} onChange={(event) => { setSort(event.target.value as Sort); setLimit(5); }}>
            <option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option>
            <option value="highest">Sao cao nhất</option><option value="lowest">Sao thấp nhất</option><option value="helpful">Hữu ích nhất</option>
          </select>
        </label>
      </div>
      {filter !== null && <button type="button" className="pd-review-clear" onClick={() => { setFilter(null); setLimit(5); }}>Xóa bộ lọc</button>}
      {list.length ? <ul className="pd-review-list">{list.slice(0, limit).map((review) => <li key={review.id} id={`pd-review-${review.id}`} tabIndex={-1} className={`pd-review-card${highlightId === review.id ? ' pd-review-card-new' : ''}`}>
        <div className="pd-review-author">
          <span className="pd-review-avatar" aria-hidden="true">{Array.from(review.name.trim())[0]?.toLocaleUpperCase('vi-VN')}</span>
          <div><h4>{review.name}</h4><ReviewStars value={review.rating} /></div>
          <time dateTime={review.createdAt}>{dateFormatter.format(new Date(review.createdAt))}</time>
        </div>
        {review.title && <h5>{review.title}</h5>}
        <p className="pd-review-body">{review.content}</p>
        <button type="button" className="pd-review-helpful" aria-pressed={model.helpfulIds.includes(review.id)}
          disabled={model.pending || Boolean(model.error)} onClick={() => { void helpful(review.id); }}>Hữu ích ({review.helpfulCount})</button>
      </li>)}</ul> : <div className="pd-review-empty"><p>Chưa có đánh giá phù hợp với bộ lọc này.</p>
        <button type="button" className="pd-review-secondary" onClick={() => { setFilter(null); setLimit(5); }}>Xóa bộ lọc</button>
      </div>}
      {list.length > limit && <button type="button" className="pd-review-load-more" onClick={() => setLimit((value) => value + 5)}>Xem thêm đánh giá ({list.length - limit})</button>}
    </div>}
    <ReviewModal open={formOpen} productName={productName} dirty={dirty} pending={model.pending}
      onClose={() => setFormOpen(false)} onDiscard={() => {
        setName(accountName); setRating(0); setTitle(''); setContent(''); setErrors({}); setSubmitError(''); setFormOpen(false);
      }}>
      {(requestClose) => (
        <form id="pd-review-form" className="pd-review-form" noValidate onSubmit={(event) => { void send(event); }}>

        <p>Cảm nhận của bạn giúp mọi người lựa chọn tốt hơn.</p>
        <fieldset className="pd-review-fields" disabled={model.pending || model.submitted || Boolean(model.error)}>
          <legend className="detail-visually-hidden">Nội dung đánh giá</legend>
          <ReviewStars value={rating} invalid={Boolean(errors.rating)} onChange={(value) => { setRating(value); setErrors((current) => ({ ...current, rating: undefined })); }} />
          {errors.rating && <p className="pd-review-field-error" id="pd-review-rating-error">{errors.rating}</p>}
          <label htmlFor="pd-review-name">Họ tên <span aria-hidden="true">*</span></label>
          <input id="pd-review-name" autoComplete="name" required maxLength={80} value={accountName || name}
            readOnly={Boolean(accountName)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'pd-review-name-error' : undefined}
            onChange={(event) => setName(event.target.value)} onBlur={() => validateField('name')} />
          {errors.name && <p className="pd-review-field-error" id="pd-review-name-error">{errors.name}</p>}
          <label htmlFor="pd-review-title">Tiêu đề <span className="pd-review-optional">(không bắt buộc)</span></label>
          <input id="pd-review-title" maxLength={120} value={title} aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'pd-review-title-error' : undefined}
            onChange={(event) => setTitle(event.target.value)} onBlur={() => validateField('title')} />
          {errors.title && <p className="pd-review-field-error" id="pd-review-title-error">{errors.title}</p>}
          <label htmlFor="pd-review-content">Nội dung đánh giá <span aria-hidden="true">*</span></label>
          <textarea id="pd-review-content" required minLength={10} maxLength={500} rows={4} value={content}
            placeholder="Bạn thích điều gì ở sản phẩm? Hãy chia sẻ trải nghiệm sử dụng…"
            aria-invalid={Boolean(errors.content)} aria-describedby={`pd-review-counter${errors.content ? ' pd-review-content-error' : ''}`}
            onChange={(event) => setContent(event.target.value)} onBlur={() => validateField('content')} />
          <div className="pd-review-counter" id="pd-review-counter">Tối thiểu 10 ký tự <span>{content.length}/500</span></div>
          {errors.content && <p className="pd-review-field-error" id="pd-review-content-error">{errors.content}</p>}

        </fieldset>
        <p className="pd-review-field-error pd-review-submit-error" role="alert">{submitError || model.error || ''}</p>
        <div className="pd-review-modal-actions">
          <button type="button" className="pd-review-secondary" disabled={model.pending} onClick={requestClose}>Hủy</button>
          <button className="pd-review-submit" type="submit" disabled={model.pending || model.submitted || Boolean(model.error)}>{model.pending ? 'Đang gửi…' : 'Gửi đánh giá'}</button>
        </div>
        </form>
      )}
    </ReviewModal>
  </section>;
}
