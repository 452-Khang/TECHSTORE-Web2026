import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import OrderItemReviewLink from '../components/checkout/OrderItemReviewLink.jsx';
import { paths } from '../config/storefront.js';
import { useAuthSession } from '../services/authSession.js';
import { getMyOrders } from '../services/myOrdersApi.js';
import { orderStatusLabel } from '../services/orderStatus.js';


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
    return <div className={`
store-container my-orders-page
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:max-1199:w-[calc(100%_-_64px)]
  component:max-767:w-[calc(100%_-_32px)] override:pt-[24px] override:pb-[48px]
`}><h1>Đơn hàng của tôi</h1>
      <p><Link to={paths.login}>Đăng nhập</Link> để xem đơn hàng của bạn.</p></div>;
  }

  return <div className={`
store-container my-orders-page
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:max-1199:w-[calc(100%_-_64px)]
  component:max-767:w-[calc(100%_-_32px)] override:pt-[24px] override:pb-[48px]
`}>
    <h1>Đơn hàng của tôi</h1>
    {loading && <p role="status">Đang tải đơn hàng…</p>}
    {error && <p className="my-order-error override:text-[color:#b91c1c]" role="alert">{error}</p>}
    {!loading && !error && orders.length === 0 && <p>Bạn chưa có đơn hàng nào. <Link to={paths.products}>Mua sắm ngay</Link></p>}
    <ul className="my-orders-list override:grid override:[list-style:none] override:[padding:0] override:[margin:16px_0_0_0] override:[gap:12px]">
      {orders.map((order) => <li key={order.id} className="my-order-card override:[padding:16px] override:[border-radius:12px] override:[border:1px_solid_#e5e7eb] override:[background:#fff]">
        <div className="my-order-head override:flex override:flex-wrap override:justify-between override:items-center override:[gap:8px]">
          <strong>Đơn #{order.id}</strong>
          <span className={`
my-order-status
  override:text-[length:0.875rem] override:[padding:2px_10px_2px_10px] override:[border-radius:999px] override:[background:#f3f4f6]
  override:[&[data-status=pending]]:[background:#fef3c7] override:[&[data-status=shipping]]:[background:#dbeafe] override:[&[data-status=completed]]:[background:#dcfce7]
  override:[&[data-status=cancelled]]:[background:#fee2e2]
`} data-status={order.status}>{orderStatusLabel(order.status)}</span>
        </div>
        <p>Ngày đặt: {dateText(order.createdAt)} · {order.items.length} sản phẩm · <strong>{money(order.totalAmount)}</strong></p>
        <Link to={`/don-hang-cua-toi/${order.id}`}>Xem chi tiết</Link>
        {order.status === 'completed' && order.items.some((item) => item.productSlug) && (
          <ul className="my-order-items override:[list-style:none] override:p-0 override:mt-3 override:grid override:gap-2">
            {order.items.filter((item) => item.productSlug).map((item) => (
              <li key={item.orderItemId} className="override:flex override:flex-wrap override:items-center override:gap-2">
                <span>{item.productTitle}</span>
                <OrderItemReviewLink item={item} />
              </li>
            ))}
          </ul>
        )}
      </li>)}
    </ul>
  </div>;
}
