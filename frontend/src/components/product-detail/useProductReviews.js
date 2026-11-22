import { useCallback, useEffect, useRef, useState } from 'react';
import { loadReviews, reviewStorageKey, submitReview, toggleHelpful } from './reviewService.js';

export function useProductReviews(slug) {
  const [state, setState] = useState({ reviews: [], submitted: false, helpfulIds: [] });
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const reload = useCallback(async () => { setState(await loadReviews(slug)); }, [slug]);
  useEffect(() => {
    let active = true;
    void loadReviews(slug).then((value) => { if (active) { setState(value); setLoading(false); } });
    const refresh = (event) => { if (event.key === reviewStorageKey(slug) || event.key === null) void reload(); };
    window.addEventListener('storage', refresh);
    return () => { active = false; window.removeEventListener('storage', refresh); };
  }, [slug, reload]);

  async function mutate(action) {
    if (busy.current) throw new Error('Đang lưu, vui lòng chờ một chút.');
    busy.current = true;
    setPending(true);
    try { setState(await action()); }
    finally { busy.current = false; setPending(false); }
  }
  return { ...state, loading, pending, reload,
    submit: (draft) => mutate(() => submitReview(slug, draft)),
    helpful: (id) => mutate(() => toggleHelpful(slug, id)) };
}

export function scrollToReviews(id = 'danh-gia') {
  const target = document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  if (id === 'pd-review-form') target?.querySelector('input:not([disabled]), textarea')?.focus({ preventScroll: true });
}
