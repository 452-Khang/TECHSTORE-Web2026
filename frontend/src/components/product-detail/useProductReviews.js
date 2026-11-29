import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuthSession } from '../../services/authSession.js';
import { deleteReview, loadReviewEligibility, loadReviews, submitReview, updateReview } from './reviewService.js';

const emptyEligibility = { submitted: false, orderItemId: null, ownedReviewIds: [] };

function summarize(reviews) {
  return { reviews, totalCount: reviews.length,
    averageRating: reviews.length ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length : null };
}

export function useProductReviews(productId) {
  const session = useAuthSession();
  const token = session?.token;
  const [state, setState] = useState({ reviews: [], totalCount: 0, averageRating: null });
  const [eligibility, setEligibility] = useState(emptyEligibility);
  const [loading, setLoading] = useState(true);
  const [eligibilityLoading, setEligibilityLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const generation = useRef(0);
  const activeRequest = useRef(null);
  const activeEligibilityRequest = useRef(null);
  const eligibilityKey = `${productId}:${token ?? ''}`;
  const currentEligibility = eligibility.key === eligibilityKey ? eligibility : emptyEligibility;
  const reload = useCallback(async () => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setLoading(true);
    try {
      const data = await loadReviews(productId, { signal: controller.signal });
      if (!controller.signal.aborted) setState(data);
    } catch (error) {
      if (!controller.signal.aborted) setState({ reviews: [], totalCount: 0, averageRating: null, error: error.message });
    } finally { if (!controller.signal.aborted) setLoading(false); }
  }, [productId]);
  useEffect(() => {
    setState({ reviews: [], totalCount: 0, averageRating: null });
    void reload();
    return () => activeRequest.current?.abort();
  }, [reload]);
  const reloadEligibility = useCallback(async () => {
    activeEligibilityRequest.current?.abort();
    const controller = new AbortController();
    activeEligibilityRequest.current = controller;
    setEligibilityLoading(true);
    try {
      const data = await loadReviewEligibility(productId, token, { signal: controller.signal });
      if (!controller.signal.aborted) setEligibility({ ...data, key: eligibilityKey });
    } catch (error) {
      if (!controller.signal.aborted) setEligibility({ ...emptyEligibility, error: error.message, key: eligibilityKey });
    } finally { if (!controller.signal.aborted) setEligibilityLoading(false); }
  }, [productId, token, eligibilityKey]);
  useEffect(() => {
    generation.current++;
    busy.current = false;
    setPending(false);
    setEligibility(emptyEligibility);
    void reloadEligibility();
    return () => { activeEligibilityRequest.current?.abort(); generation.current++; };
  }, [reloadEligibility]);

  async function mutate(action, apply) {
    if (busy.current) throw new Error('Đang lưu, vui lòng chờ một chút.');
    busy.current = true;
    setPending(true);
    const currentGeneration = generation.current;
    try {
      const result = await action();
      if (currentGeneration !== generation.current) return;
      setState((current) => summarize(apply(current.reviews, result)));
      await Promise.all([reload(), reloadEligibility()]);
      return result;
    } finally {
      if (currentGeneration === generation.current) { busy.current = false; setPending(false); }
    }
  }
  function submit(draft) {
    return mutate(() => submitReview(productId, draft, { token, orderItemId: currentEligibility.orderItemId }),
      (reviews, review) => [review, ...reviews.filter((item) => item.id !== review.id)]);
  }
  function assertOwner(reviewId) {
    if (!token || !currentEligibility.ownedReviewIds.includes(String(reviewId)))
      throw new Error('Bạn chỉ có thể sửa hoặc xóa đánh giá của mình.');
  }
  async function update(reviewId, draft) {
    assertOwner(reviewId);
    return mutate(() => updateReview(productId, reviewId, draft, { token }),
      (reviews, review) => reviews.map((item) => item.id === review.id ? review : item));
  }
  async function remove(reviewId) {
    assertOwner(reviewId);
    return mutate(() => deleteReview(reviewId, { token }),
      (reviews) => reviews.filter((item) => item.id !== String(reviewId)));
  }
  const canReview = Boolean(token && currentEligibility.orderItemId && !currentEligibility.submitted && !eligibilityLoading);
  const eligibilityMessage = eligibilityLoading ? 'Đang kiểm tra quyền đánh giá…'
    : !token ? 'Đăng nhập để đánh giá sản phẩm đã mua.'
      : currentEligibility.error ?? (currentEligibility.submitted ? 'Bạn đã đánh giá sản phẩm này.'
        : !currentEligibility.orderItemId ? 'Bạn chỉ có thể đánh giá sản phẩm trong đơn hàng đã hoàn thành.' : 'Chia sẻ trải nghiệm của bạn về sản phẩm đã mua.');
  return { ...state, submitted: currentEligibility.submitted, ownedReviewIds: currentEligibility.ownedReviewIds,
    loading, eligibilityLoading, pending, reload, submit, update, remove, canReview, eligibilityMessage };
}

export function scrollToReviews(id = 'danh-gia') {
  const target = document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  if (id === 'pd-review-form') target?.querySelector('input:not([disabled]), textarea')?.focus({ preventScroll: true });
}
