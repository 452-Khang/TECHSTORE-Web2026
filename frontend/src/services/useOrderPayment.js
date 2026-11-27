import { useEffect, useRef, useState } from 'react';
import { cancelMyOrder, getMyOrder } from './myOrdersApi.js';
import { createPaymentUrl, refreshPaymentStatus } from './checkoutApi.js';

export function useOrderPayment(token, id, returnedProvider) {
  const [snapshot, setSnapshot] = useState({ token, id, loading: Boolean(token), order: null, error: '' });
  const [action, setAction] = useState({ token, id, pending: null, error: '' });
  const [watch, setWatch] = useState({ token, id, active: false, expired: false, error: '' });
  const [revision, setRevision] = useState(0);
  const [watchRevision, setWatchRevision] = useState(0);
  const request = useRef(null);
  const current = snapshot.token === token && snapshot.id === id ? snapshot : { loading: Boolean(token), order: null, error: '' };
  const currentAction = action.token === token && action.id === id ? action : { pending: null, error: '' };
  const currentWatch = watch.token === token && watch.id === id ? watch : { active: false, expired: false, error: '' };
  const order = current.order;
  const online = ['VNPAY', 'MOMO'].includes(order?.paymentMethod);
  const returned = online && returnedProvider === order.paymentMethod.toLowerCase();

  useEffect(() => () => request.current?.abort(), [token, id]);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setSnapshot({ token, id, loading: true, order: null, error: '' });
    getMyOrder(token, id, controller.signal).then(data => {
      if (!controller.signal.aborted) setSnapshot({ token, id, loading: false, order: data, error: '' });
    }).catch(error => {
      if (!controller.signal.aborted) setSnapshot({ token, id, loading: false, order: null, error: error.message });
    });
    return () => controller.abort();
  }, [token, id, revision]);

  async function perform(kind, controller = new AbortController()) {
    if (request.current || !token || !order) return;
    if (kind === 'cancel' && !window.confirm('Bạn chắc chắn muốn hủy đơn hàng này?')) return;
    request.current = controller;
    setAction({ token, id, pending: kind, error: '' });
    try {
      if (kind === 'pay') {
        const url = await createPaymentUrl(token, order.id, controller.signal, order.paymentMethod);
        if (!controller.signal.aborted) window.location.assign(url);
      } else {
        if (kind === 'refresh') await refreshPaymentStatus(token, order.id, order.paymentMethod, controller.signal);
        const data = kind === 'cancel' ? await cancelMyOrder(token, id, controller.signal) : await getMyOrder(token, id, controller.signal);
        if (!controller.signal.aborted) {
          setSnapshot({ token, id, loading: false, order: data, error: '' });
          setWatchRevision(value => value + 1);
        }
      }
    } catch (error) {
      if (!controller.signal.aborted) setAction({ token, id, pending: null, error: error.message });
    } finally {
      if (request.current === controller) {
        request.current = null;
        if (!controller.signal.aborted) setAction(current => ({ ...current, pending: null }));
      }
    }
  }

  // Reconcile once on a gateway return; URL parameters never establish success.
  useEffect(() => {
    if (!returned || order?.paymentStatus !== 'pending') return;
    const controller = new AbortController();
    perform('refresh', controller);
    return () => controller.abort();
  }, [token, id, returned, order?.paymentMethod]);

  // Poll our read-only order endpoint for at most one minute, never create another charge.
  useEffect(() => {
    if (!token || !online || order?.paymentStatus !== 'pending') return;
    const controller = new AbortController();
    const started = Date.now();
    let timer;
    setWatch({ token, id, active: true, expired: false, error: '' });
    async function poll() {
      if (controller.signal.aborted) return;
      if (Date.now() - started >= 60000) { setWatch({ token, id, active: false, expired: true, error: '' }); return; }
      if (document.hidden || request.current) { timer = setTimeout(poll, 5000); return; }
      try {
        const data = await getMyOrder(token, id, controller.signal);
        if (controller.signal.aborted) return;
        if (!request.current) {
          setSnapshot({ token, id, loading: false, order: data, error: '' });
          if (data.paymentStatus !== 'pending') setAction({ token, id, pending: null, error: '' });
        }
        if (data.paymentStatus === 'pending') timer = setTimeout(poll, 5000);
      } catch (error) {
        if (!controller.signal.aborted) setWatch({ token, id, active: false, expired: true, error: error.message });
      }
    }
    timer = setTimeout(poll, 5000);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [token, id, online, order?.paymentStatus, watchRevision]);

  return { ...current, error: current.error || currentAction.error, pendingAction: currentAction.pending,
    returned, polling: order?.paymentStatus === 'pending' && currentWatch.active,
    watchMessage: order?.paymentStatus === 'pending' ? currentWatch.error || (currentWatch.expired ? 'Chưa nhận được kết quả cuối cùng. Vui lòng bấm kiểm tra trạng thái để tiếp tục.' : '') : '',
    pay: () => perform('pay'), refresh: () => perform('refresh'), cancel: () => perform('cancel'),
    reload: () => setRevision(value => value + 1),
  };
}
