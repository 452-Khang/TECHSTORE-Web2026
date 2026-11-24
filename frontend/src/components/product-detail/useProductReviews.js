import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuthSession } from '../../services/authSession.js';
import { loadReviewEligibility, loadReviews, submitReview } from './reviewService.js';

export function useProductReviews(productId) {
  const session = useAuthSession();
  const token = session?.token;
  const [state, setState] = useState({ reviews: [], totalCount: 0, averageRating: null });
  const [eligibility, setEligibility] = useState({ submitted: false, orderItemId: null });
  const [loading, setLoading] = useState(true);
  const [eligibilityLoading, setEligibilityLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const generation = useRef(0);
  const activeRequest = useRef(null);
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
  useEffect(() => {
    const controller = new AbortController();
    generation.current++;
    busy.current = false;
    setPending(false);
    setEligibility({ submitted: false, orderItemId: null });
    setEligibilityLoading(true);
    void loadReviewEligibility(productId, token, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setEligibility(data); })
      .catch((error) => { if (!controller.signal.aborted) setEligibility({ submitted: false, orderItemId: null, error: error.message }); })
      .finally(() => { if (!controller.signal.aborted) setEligibilityLoading(false); });
    return () => { controller.abort(); generation.current++; };
  }, [productId, token]);

  async function submit(draft) {
    if (busy.current) throw new Error('Đang lưu, vui lòng chờ một chút.');
    busy.current = true;
    setPending(true);
    const currentGeneration = generation.current;
    try {
      const review = await submitReview(productId, draft, { token, orderItemId: eligibility.orderItemId });
      if (currentGeneration !== generation.current) return;
      setEligibility({ submitted: true, orderItemId: null });
      setState((current) => {
        const reviews = [review, ...current.reviews.filter((item) => item.id !== review.id)];
        return { reviews, totalCount: reviews.length,
          averageRating: reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length };
      });
      await reload();
    } finally {
      if (currentGeneration === generation.current) { busy.current = false; setPending(false); }
    }
  }
  const canReview = Boolean(token && eligibility.orderItemId && !eligibility.submitted && !eligibilityLoading);
  const eligibilityMessage = eligibilityLoading ? 'Đang kiểm tra quyền đánh giá…'
    : !token ? 'Đăng nhập để đánh giá sản phẩm đã mua.'
      : eligibility.error ?? (eligibility.submitted ? 'Bạn đã đánh giá sản phẩm này.'
        : !eligibility.orderItemId ? 'Bạn chỉ có thể đánh giá sản phẩm trong đơn hàng đã hoàn thành.' : 'Chia sẻ trải nghiệm của bạn về sản phẩm đã mua.');
  return { ...state, submitted: eligibility.submitted, loading, pending, reload, submit, canReview, eligibilityMessage };
}

export function scrollToReviews(id = 'danh-gia') {
  const target = document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  if (id === 'pd-review-form') target?.querySelector('input:not([disabled]), textarea')?.focus({ preventScroll: true });
}
