import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAuthSession } from '../services/authSession.js';
import { cancelMyOrder, getMyOrder } from '../services/myOrdersApi.js';
import { orderStatusLabel, paymentStatusLabel } from '../services/orderStatus.js';
import { createPaymentUrl, paymentGatewayLabel, paymentMethodLabel, refreshMomoPayment } from '../services/checkoutApi.js';


const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);

export default function MyOrderDetailPage() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const session = useAuthSession();
  const token = session?.token;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(token));
  const [revision, setRevision] = useState(0);
  const [paymentAction, setPaymentAction] = useState(null);
  const paymentRequest = useRef(null);
  const gateway = paymentGatewayLabel[order?.paymentMethod];
  const pendingPayment = order?.paymentStatus === 'pending';
  const paid = order?.paymentStatus === 'paid';
  const returnedFromGateway = Boolean(gateway && search.get('payment') === order.paymentMethod.toLowerCase());

  useEffect(() => {
    document.title = `Đơn hàng #${id} | TECHSTORE`;
    if (!token) return undefined;
    const controller = new AbortController();
    setLoading(true);
    getMyOrder(token, id, controller.signal)
      .then((data) => { setOrder(data); setError(''); })
      .catch((e) => { if (!controller.signal.aborted) { setOrder(null); setError(e.message); } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, id, revision]);

  useEffect(() => {
    setPaymentAction(null);
    return () => paymentRequest.current?.abort();
  }, [id, token]);

  async function handlePayment(action) {
    if (paymentRequest.current) return;
    const controller = new AbortController();
    paymentRequest.current = controller;
    setPaymentAction(action);
    setError('');
    try {
      if (action === 'pay') {
        const url = await createPaymentUrl(token, order.id, controller.signal, order.paymentMethod);
        if (!controller.signal.aborted) window.location.assign(url);
      } else {
        if (order.paymentMethod === 'MOMO') await refreshMomoPayment(token, order.id, controller.signal);
        if (!controller.signal.aborted) setRevision(value => value + 1);
      }
    } catch (error) {
      if (!controller.signal.aborted) setError(error.message);
    } finally {
      paymentRequest.current = null;
      if (!controller.signal.aborted) setPaymentAction(null);
    }
  }

  async function handleCancel() {
    if (!window.confirm('Bạn chắc chắn muốn hủy đơn hàng này?')) return;
    try {
      setOrder(await cancelMyOrder(token, id));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }

  if (!token) return <div className={`
store-container my-orders-page
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:max-1199:w-[calc(100%_-_64px)]
  component:max-767:w-[calc(100%_-_32px)] override:pt-[24px] override:pb-[48px]
`}><p><Link to="/dang-nhap">Đăng nhập</Link> để xem đơn hàng.</p></div>;
  if (loading) return <div className={`
store-container my-orders-page
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:max-1199:w-[calc(100%_-_64px)]
  component:max-767:w-[calc(100%_-_32px)] override:pt-[24px] override:pb-[48px]
`}><p role="status">Đang tải đơn hàng…</p></div>;

  return <div className={`
store-container my-orders-page
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:max-1199:w-[calc(100%_-_64px)]
  component:max-767:w-[calc(100%_-_32px)] override:pt-[24px] override:pb-[48px]
`}>
    <p><Link to="/don-hang-cua-toi">← Đơn hàng của tôi</Link></p>
    {error && <p className="my-order-error override:text-[color:#b91c1c]" role="alert">{error}</p>}
    {order && <article className="my-order-card override:[padding:16px] override:[border-radius:12px] override:[border:1px_solid_#e5e7eb] override:[background:#fff]">
      <div className="my-order-head override:flex override:flex-wrap override:justify-between override:items-center override:[gap:8px]">
        <h1>Đơn #{order.id}</h1>
        <span className={`
my-order-status
  override:text-[length:0.875rem] override:[padding:2px_10px_2px_10px] override:[border-radius:999px] override:[background:#f3f4f6]
  override:[&[data-status=pending]]:[background:#fef3c7] override:[&[data-status=shipping]]:[background:#dbeafe] override:[&[data-status=completed]]:[background:#dcfce7]
  override:[&[data-status=cancelled]]:[background:#fee2e2]
`} data-status={order.status}>{orderStatusLabel(order.status)}</span>
      </div>
      <p>Người nhận: {order.receiverName} · {order.receiverPhone}</p>
      <p>Địa chỉ giao hàng: {order.shippingAddress}</p>
      <p>Thanh toán: {paymentMethodLabel[order.paymentMethod] ?? order.paymentMethod}</p>
      {order.paymentStatus && <p role="status">{paymentStatusLabel(order.paymentStatus)}</p>}
      <ul className="my-order-items override:pl-[18px] override:[margin:12px_0_12px_0]">
        {order.items.map((item) => <li key={item.productId}>{item.productTitle} × {item.quantity} — {money(item.subTotal)}</li>)}
      </ul>
      {order.couponCode && <p>Mã giảm giá {order.couponCode} · −{money(order.discountAmount)}</p>}
      <p><strong>Tổng tiền: {money(order.totalAmount)}</strong></p>
      <div className="my-order-actions override:mt-[12px] override:flex override:flex-wrap override:items-center override:[gap:12px]">
        {order.status === 'pending' && gateway && !paid && !(pendingPayment && returnedFromGateway) &&
          <button type="button" disabled={Boolean(paymentAction)} onClick={() => handlePayment('pay')}>
            {paymentAction === 'pay' ? `Đang mở ${gateway}…` : `Tiếp tục thanh toán ${gateway}`}
          </button>}
        {gateway && pendingPayment && <button type="button" disabled={Boolean(paymentAction)} onClick={() => handlePayment('refresh')}>
          {paymentAction === 'refresh' ? 'Đang kiểm tra…' : 'Kiểm tra trạng thái thanh toán'}
        </button>}
        {order.status === 'pending' && (!gateway || (!pendingPayment && !paid)) &&
          <button type="button" disabled={Boolean(paymentAction)} onClick={handleCancel}>Hủy đơn</button>}
      </div>
    </article>}
  </div>;
}
