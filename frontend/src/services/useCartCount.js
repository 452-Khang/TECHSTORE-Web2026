import { useEffect, useState } from 'react';
import { useAuthSession } from './authSession.js';
import { getCart } from './cartApi.js';

export function useCartCount() {
  const session = useAuthSession();
  const [count, setCount] = useState(0);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const refresh = () => setVersion((value) => value + 1);
    window.addEventListener('techstore:cart-changed', refresh);
    return () => window.removeEventListener('techstore:cart-changed', refresh);
  }, []);

  useEffect(() => {
    if (!session) {
      setCount(0);
      return undefined;
    }
    const controller = new AbortController();
    getCart(session.token, controller.signal)
      .then((cart) => setCount(cart.totalQuantity))
      .catch(() => setCount(0));
    return () => controller.abort();
  }, [session, version]);

  return count;
}