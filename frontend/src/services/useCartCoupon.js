import { useEffect, useRef, useState } from 'react';
import { checkCoupon, readCouponCode, saveCouponCode } from './couponApi.js';

// Persist only the code. Every new cart snapshot must receive a fresh server quote.
export function useCartCoupon(token, cart, ready) {
  const [selection, setSelection] = useState(() => ({ token, code: token ? readCouponCode() : '' }));
  const [quote, setQuote] = useState(null);
  const [failure, setFailure] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const revalidation = useRef(null);
  const code = selection.token === token ? selection.code : '';
  const currentQuote = ready && quote && quote.token === token && quote.cart === cart && quote.data.code === code ? quote.data : null;
  const error = failure && failure.token === token && failure.cart === cart ? failure.message : '';

  useEffect(() => { setSelection({ token, code: token ? readCouponCode() : '' }); }, [token]);
  useEffect(() => {
    if (!token || !ready || !code) return;
    if (!cart.items.length) { saveCouponCode(''); setSelection({ token, code: '' }); return; }
    if (quote && quote.token === token && quote.cart === cart && quote.data.code === code) return;
    const controller = new AbortController();
    revalidation.current = controller;
    setFailure(null);
    checkCoupon(code, cart.totalAmount, controller.signal).then(data => {
      if (!controller.signal.aborted) setQuote({ token, cart, data });
    }).catch(cause => {
      if (controller.signal.aborted) return;
      setFailure({ token, cart, message: cause.message });
      if (cause.status === 400) { saveCouponCode(''); setSelection({ token, code: '' }); }
    });
    return () => controller.abort();
  }, [token, code, cart, ready, attempt]);

  function select(data) {
    revalidation.current?.abort();
    saveCouponCode(data.code);
    setFailure(null);
    setSelection({ token, code: data.code });
    setQuote({ token, cart, data });
  }
  function remove() {
    revalidation.current?.abort();
    saveCouponCode(''); setSelection({ token, code: '' }); setQuote(null); setFailure(null);
  }
  return { code, applied: currentQuote, error, select, remove,
    pending: Boolean(code) && !currentQuote && !error,
    blocked: Boolean(code) && !currentQuote,
    totalAmount: currentQuote?.totalAmount ?? cart.totalAmount,
    retry: () => { setFailure(null); setAttempt(value => value + 1); },
  };
}
