import { useEffect, useState } from 'react';
import { loadHomeCatalog, loadNewestHomeProducts } from './homeCatalogApi.js';

export function useHomeCatalog({ includeNewest = false } = {}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: 'loading', categories: [], newestProducts: [] });

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      loadHomeCatalog({ signal: controller.signal }),
      includeNewest ? loadNewestHomeProducts({ signal: controller.signal }) : Promise.resolve([]),
    ]).then(([categories, newestProducts]) => {
      if (!controller.signal.aborted) setState({ status: 'success', categories, newestProducts });
    }).catch((error) => {
      if (!controller.signal.aborted) {
        setState({ status: 'error', categories: [], newestProducts: [], error: error.message });
        controller.abort();
      }
    });
    return () => controller.abort();
  }, [attempt, includeNewest]);

  function retry() {
    setState({ status: 'loading', categories: [], newestProducts: [] });
    setAttempt((value) => value + 1);
  }

  return { ...state, retry };
}
