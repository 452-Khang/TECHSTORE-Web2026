import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAuthSession } from '../services/authSession.js';
import { useOrderPayment } from '../services/useOrderPayment.js';
import OrderItemReviewLink from '../components/checkout/OrderItemReviewLink.jsx';
import OrderPaymentPanel from '../components/checkout/OrderPaymentPanel.jsx';
import { orderStatusLabel, paymentStatusLabel } from '../services/orderStatus.js';
import { paymentGatewayLabel, paymentMethodLabel } from '../services/checkoutApi.js';


const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);

export default function MyOrderDetailPage() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const session = useAuthSession();
  const token = session?.token;
  const payment = useOrderPayment(token, id, search.get('payment'));
  const { order, error, loading } = payment;
  const gateway = paymentGatewayLabel[order?.paymentMethod];
  useEffect(() => { document.title = `Đơn hàng #${id} | TECHSTORE`; return () => { document.title = 'TECHSTORE'; }; }, [id]);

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
    {error && <div className="my-order-error override:text-[color:#b91c1c]" role="alert"><p>{error}</p>{!order && <button type="button" className="order-payment-button" onClick={payment.reload}>Thử lại</button>}</div>}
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
        {order.items.map((item) => <li key={item.orderItemId ?? item.productId}>
          {item.productTitle} × {item.quantity} — {money(item.subTotal)}
          {order.status === 'completed' && item.productSlug && <span className="override:ml-2"><OrderItemReviewLink item={item} /></span>}
        </li>)}
      </ul>
      {order.couponCode && <p>Mã giảm giá {order.couponCode} · −{money(order.discountAmount)}</p>}
      <p><strong>Tổng tiền: {money(order.totalAmount)}</strong></p>
      <OrderPaymentPanel order={order} payment={payment} />
      {order.status === 'pending' && (!gateway || ['unpaid', 'failed'].includes(order.paymentStatus)) &&
        <button type="button" className="order-payment-button" disabled={Boolean(payment.pendingAction)} onClick={payment.cancel}>Hủy đơn</button>}

    </article>}
  </div>;
}
