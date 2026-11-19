import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '../config/storefront.js';
import { useAuthSession } from '../services/authSession.js';
import { getMyOrders } from '../services/myOrdersApi.js';
import { orderStatusLabel } from '../services/orderStatus.js';
import './myOrders.css';

const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);
const dateText = (value) => new Date(value).toLocaleDateString('vi-VN');

export default function MyOrdersPage() {
  const session = useAuthSession();
  const token = session?.token;
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    document.title = 'Đơn hàng của tôi | TECHSTORE';
    if (!token) return undefined;
    const controller = new AbortController();
    setLoading(true);
    getMyOrders(token, controller.signal)
      .then((data) => { setOrders(data); setError(''); })
      .catch((e) => { if (!controller.signal.aborted) setError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token]);

  if (!token) {
    return <div className="store-container my-orders-page"><h1>Đơn hàng của tôi</h1>
      <p><Link to={paths.login}>Đăng nhập</Link> để xem đơn hàng của bạn.</p></div>;
  }

  return <div className="store-container my-orders-page">
    <h1>Đơn hàng của tôi</h1>
    {loading && <p role="status">Đang tải đơn hàng…</p>}
    {error && <p className="my-order-error" role="alert">{error}</p>}
    {!loading && !error && orders.length === 0 && <p>Bạn chưa có đơn hàng nào. <Link to={paths.products}>Mua sắm ngay</Link></p>}
    <ul className="my-orders-list">
      {orders.map((order) => <li key={order.id} className="my-order-card">
        <div className="my-order-head">
          <strong>Đơn #{order.id}</strong>
          <span className="my-order-status" data-status={order.status}>{orderStatusLabel(order.status)}</span>
        </div>
        <p>Ngày đặt: {dateText(order.createdAt)} · {order.items.length} sản phẩm · <strong>{money(order.totalAmount)}</strong></p>
        <Link to={`/don-hang-cua-toi/${order.id}`}>Xem chi tiết</Link>
      </li>)}
    </ul>
  </div>;
}