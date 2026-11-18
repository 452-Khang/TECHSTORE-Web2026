import { useEffect, useState } from 'react';
import { useAuthSession } from './authSession.js';
import { getCart } from './cartApi.js';

export function useCartCount() {
  const session = useAuthSession();
  const [state, setState] = useState({ token: null, count: 0 });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener('techstore:cart-changed', refresh);
    return () => window.removeEventListener('techstore:cart-changed', refresh);
  }, []);

  useEffect(() => {
    if (!session) {
      setState({ token: null, count: 0 });
      return undefined;
    }
    const controller = new AbortController();
    getCart(session.token, controller.signal)
      .then(cart => { if (!controller.signal.aborted) setState({ token: session.token, count: cart.totalQuantity }); })
      .catch(() => { if (!controller.signal.aborted) setState({ token: session.token, count: 0 }); });
    return () => controller.abort();
  }, [session, version]);

  return state.token === session?.token ? state.count : 0;
}
