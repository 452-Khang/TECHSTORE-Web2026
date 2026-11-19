// Page-local persistence adapter. Replace these async functions with API calls later;
// the review UI and its data contract can remain unchanged. No demo reviews are generated.
export type ProductReview = {
  id: string;
  name: string;
  rating: number;
  title: string;
  content: string;
  createdAt: string;
  helpfulCount: number;
};

export type ReviewState = {
  reviews: ProductReview[];
  submitted: boolean;
  helpfulIds: string[];
  error?: string;
};
export type ReviewDraft = Pick<ProductReview, 'name' | 'rating' | 'title' | 'content'>;
const storageError = 'Không thể đọc hoặc lưu đánh giá trên trình duyệt này. Vui lòng kiểm tra quyền lưu trữ và thử lại.';
export const reviewStorageKey = (slug: string) => `techstore_reviews_${slug}`;
const emptyState = (): ReviewState => ({ reviews: [], submitted: false, helpfulIds: [] });
export const cleanReviewText = (value: string) => value.replace(/\r\n?/g, '\n').trim()
  .replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n');

function isReview(value: unknown): value is ProductReview {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && item.id.length > 0
    && typeof item.name === 'string' && item.name.trim().length > 0 && item.name.length <= 80
    && Number.isInteger(item.rating) && Number(item.rating) >= 1 && Number(item.rating) <= 5
    && typeof item.title === 'string' && item.title.length <= 120
    && typeof item.content === 'string' && item.content.trim().length >= 10 && item.content.length <= 500
    && typeof item.createdAt === 'string' && Number.isFinite(Date.parse(item.createdAt))
    && Number.isSafeInteger(item.helpfulCount) && Number(item.helpfulCount) >= 0;
}

function read(slug: string): ReviewState {
  try {
    const raw = window.localStorage.getItem(reviewStorageKey(slug));
    if (raw === null) return emptyState();
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.reviews) || !data.reviews.every(isReview)
      || typeof data.submitted !== 'boolean' || !Array.isArray(data.helpfulIds)
      || !data.helpfulIds.every((id: unknown) => typeof id === 'string')
      || new Set(data.reviews.map((item: ProductReview) => item.id)).size !== data.reviews.length) {
      throw new Error('Invalid review storage');
    }
    return { reviews: data.reviews, submitted: data.submitted,
      helpfulIds: [...new Set<string>(data.helpfulIds)].filter((id) =>
        data.reviews.some((item: ProductReview) => item.id === id && item.helpfulCount > 0)) };
  } catch { return { ...emptyState(), error: storageError }; }
}

function write(slug: string, state: ReviewState): ReviewState {
  try { window.localStorage.setItem(reviewStorageKey(slug), JSON.stringify(state)); }
  catch { throw new Error(storageError); }
  return state;
}

export async function loadReviews(slug: string): Promise<ReviewState> { return read(slug); }

export async function submitReview(slug: string, draft: ReviewDraft): Promise<ReviewState> {
  const state = read(slug);
  if (state.error) throw new Error(state.error);
  if (state.submitted) throw new Error('Bạn đã gửi đánh giá cho sản phẩm này trên trình duyệt này.');
  const review: ProductReview = { ...draft, name: cleanReviewText(draft.name),
    title: cleanReviewText(draft.title), content: cleanReviewText(draft.content),
    id: window.crypto.randomUUID(), createdAt: new Date().toISOString(), helpfulCount: 0 };
  if (!isReview(review)) throw new Error('Thông tin đánh giá chưa hợp lệ. Vui lòng kiểm tra lại.');
  return write(slug, { ...state, reviews: [review, ...state.reviews], submitted: true });
}

export async function toggleHelpful(slug: string, id: string): Promise<ReviewState> {
  const state = read(slug);
  if (state.error) throw new Error(state.error);
  if (!state.reviews.some((item) => item.id === id)) throw new Error('Đánh giá không còn tồn tại.');
  const selected = state.helpfulIds.includes(id);
  return write(slug, { ...state,
    helpfulIds: selected ? state.helpfulIds.filter((value) => value !== id) : [...state.helpfulIds, id],
    reviews: state.reviews.map((item) => item.id === id
      ? { ...item, helpfulCount: Math.max(0, item.helpfulCount + (selected ? -1 : 1)) } : item) });
}
