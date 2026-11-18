import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuthSession } from '../services/authSession.js';
import { cancelMyOrder, getMyOrder } from '../services/myOrdersApi.js';
import { orderStatusLabel } from '../services/orderStatus.js';
import './myOrders.css';

const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);

export default function MyOrderDetailPage() {
  const { id } = useParams();
  const session = useAuthSession();
  const token = session?.token;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(token));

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
  }, [token, id]);

  async function handleCancel() {
    if (!window.confirm('Bạn chắc chắn muốn hủy đơn hàng này?')) return;
    try {
      setOrder(await cancelMyOrder(token, id));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }

  if (!token) return <div className="store-container my-orders-page"><p><Link to="/dang-nhap">Đăng nhập</Link> để xem đơn hàng.</p></div>;
  if (loading) return <div className="store-container my-orders-page"><p role="status">Đang tải đơn hàng…</p></div>;

  return <div className="store-container my-orders-page">
    <p><Link to="/don-hang-cua-toi">← Đơn hàng của tôi</Link></p>
    {error && <p className="my-order-error" role="alert">{error}</p>}
    {order && <article className="my-order-card">
      <div className="my-order-head">
        <h1>Đơn #{order.id}</h1>
        <span className="my-order-status" data-status={order.status}>{orderStatusLabel(order.status)}</span>
      </div>
      <p>Người nhận: {order.receiverName} · {order.receiverPhone}</p>
      <p>Địa chỉ giao hàng: {order.shippingAddress}</p>
      <p>Thanh toán: {order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : order.paymentMethod}</p>
      <ul className="my-order-items">
        {order.items.map((item) => <li key={item.productId}>{item.productTitle} × {item.quantity} — {money(item.subTotal)}</li>)}
      </ul>
      <p><strong>Tổng tiền: {money(order.totalAmount)}</strong></p>
      <div className="my-order-actions">
        {order.status === 'pending' && <button type="button" onClick={handleCancel}>Hủy đơn</button>}
      </div>
    </article>}
  </div>;
}