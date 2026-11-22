import { useCallback, useEffect, useRef, useState } from 'react';
import { cartChanged, getCart, removeCartItem, updateCartItem } from './cartApi.js';
export const emptyCart = { items: [], totalQuantity: 0, totalAmount: 0 };

export function useServerCart(token) {
  const [state, setState] = useState({ token, cart: emptyCart, status: token ? 'loading' : 'idle', error: '', busy: false });
  const [version, setVersion] = useState(0);
  const lock = useRef(false);
  const owner = useRef(token);
  owner.current = token;
  const mutation = useRef(null);
  const refresh = useCallback(() => setVersion(value => value + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    if (!token) { setState({ token, cart: emptyCart, status: 'idle', error: '', busy: false }); return () => controller.abort(); }
    setState({ token, cart: emptyCart, status: 'loading', error: '', busy: false });
    getCart(token, controller.signal).then(cart => {
      if (!controller.signal.aborted) { setState({ token, cart, status: 'ready', error: '', busy: false }); cartChanged(); }
    }).catch(error => {
      if (!controller.signal.aborted) setState({ token, cart: emptyCart, status: 'error', error: error.message, busy: false });
    });
    return () => controller.abort();
  }, [token, version]);
  useEffect(() => () => mutation.current?.abort(), [token]);
  async function run(action) {
    if (lock.current || !token) return false;
    lock.current = true;
    const controller = new AbortController();
    mutation.current = controller;
    setState(current => ({ ...current, busy: true }));
    try {
      const cart = await action(token, controller.signal);
      if (owner.current !== token || controller.signal.aborted) return false;
      setState({ token, cart, status: 'ready', error: '', busy: false });
      return true;
    } catch (error) {
      if (owner.current === token && !controller.signal.aborted) setState(current => ({ ...current, error: error.message, busy: false }));
      return false;
    } finally { lock.current = false; }
  }
  return {
    ...(state.token === token ? state : { cart: emptyCart, status: token ? 'loading' : 'idle', error: '', busy: false }), reload: refresh,
    updateQuantity: (productId, quantity) => run((authToken, signal) => updateCartItem(authToken, productId, quantity, signal)),
    removeItem: productId => run((authToken, signal) => removeCartItem(authToken, productId, signal)),
  };
}
