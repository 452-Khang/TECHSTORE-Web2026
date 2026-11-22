import { useEffect, useState } from 'react';
import { loadHomeCatalog, loadHomePage } from './homeCatalogApi.js';

const emptyCatalog = (status) => ({ status, categories: [], newestProducts: [], discountedProducts: [],
  bestSellingProducts: [], brands: [], maximumDiscountPercent: null });

export function useHomeCatalog({ includeNewest = false } = {}) {
  const mode = includeNewest ? 'home' : 'categories';
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(() => ({ ...emptyCatalog('loading'), mode }));

  useEffect(() => {
    const controller = new AbortController();
    setState({ ...emptyCatalog('loading'), mode });
    const request = includeNewest ? loadHomePage({ signal: controller.signal })
      : loadHomeCatalog({ signal: controller.signal }).then((categories) => ({ categories }));
    request.then((data) => {
      if (!controller.signal.aborted) setState({ ...emptyCatalog('success'), ...data, mode });
    }).catch((error) => {
      if (!controller.signal.aborted) {
        setState({ ...emptyCatalog('error'), error: error.message, mode });
        controller.abort();
      }
    });
    return () => controller.abort();
  }, [attempt, includeNewest, mode]);

  function retry() {
    setState({ ...emptyCatalog('loading'), mode });
    setAttempt((value) => value + 1);
  }

  return { ...(state.mode === mode ? state : emptyCatalog('loading')), retry };
}
