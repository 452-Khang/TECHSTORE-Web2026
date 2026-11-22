import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuthSession } from '../services/authSession.js';
import { getAdminOrders, getAdminOrderSummary, updateAdminOrderStatus } from '../services/adminOrdersApi.js';
import './admin.css';

const statuses = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};
// Khớp máy trạng thái ở AdminOrderService: không đi ngược.
const nextStatuses = {
  pending: ['shipping', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['completed', 'cancelled'],
};
const actionLabels = { shipping: 'Chuyển sang Đang giao', completed: 'Hoàn thành đơn', cancelled: 'Hủy đơn' };
const money = new Intl.NumberFormat('vi-VN');
const formatMoney = (value) => money.format(value) + ' ₫';
const formatDate = (value) => new Date(value).toLocaleDateString('vi-VN');

function OrderStatus({ status }) {
  return <span className={'admin-status admin-status-' + status}>{statuses[status] ?? status}</span>;
}

export default function AdminOrdersPage() {
  const session = useAuthSession();
  const token = session?.token;
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const status = Object.hasOwn(statuses, params.get('trangThai')) ? params.get('trangThai') : '';
  const requestedPage = Number(params.get('trang'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [data, setData] = useState({ items: [], totalCount: 0, page: 1, pageSize: 10 });
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const dialogRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    document.title = 'Quản lý đơn hàng | TECHSTORE Admin';
    return () => { document.title = 'TECHSTORE'; };
  }, []);

  useEffect(() => {
    if (!token) return undefined;
    const controller = new AbortController();
    setLoading(true);
    Promise.all([
      getAdminOrders(token, { status, q: query, page }, controller.signal),
      getAdminOrderSummary(token, controller.signal),
    ])
      .then(([list, stats]) => { setData(list); setSummary(stats); setError(''); })
      .catch((e) => { if (!controller.signal.aborted) setError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, status, query, page, reloadKey]);

  useEffect(() => {
    if (selectedOrder) dialogRef.current?.showModal();
  }, [selectedOrder]);

  function updateFilters(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'trang') next.delete('trang');
    setParams(next, { replace: true });
  }

  async function changeStatus(newStatus) {
    if (newStatus === 'cancelled' && !window.confirm('Bạn chắc chắn muốn hủy đơn hàng này? Tồn kho sẽ được hoàn lại.')) return;
    try {
      const updated = await updateAdminOrderStatus(token, selectedOrder.id, newStatus);
      setSelectedOrder(updated);
      setActionError('');
      setReloadKey((key) => key + 1);
    } catch (e) {
      setActionError(e.message);
    }
  }

  const pageCount = Math.max(1, Math.ceil(data.totalCount / data.pageSize));
  const statistics = [
    { label: 'TỔNG ĐƠN', value: summary?.totalOrders ?? '—', note: 'Tất cả đơn', tone: 'blue' },
    { label: 'CHỜ XÁC NHẬN', value: summary?.pending ?? '—', note: 'Cần xử lý', tone: 'yellow' },
    { label: 'ĐANG GIAO', value: summary?.shipping ?? '—', note: 'Đang hoạt động', tone: 'blue' },
    { label: 'DOANH THU', value: summary ? formatMoney(summary.revenue) : '—', note: 'Đơn hoàn thành', tone: 'blue' },
  ];

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <h1>QUẢN LÝ ĐƠN HÀNG</h1>
          <p>Theo dõi, xác nhận và cập nhật trạng thái đơn</p>
        </div>
        <button className="primary-button admin-list-button" type="button" onClick={() => {
          document.getElementById('admin-don-hang')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          searchRef.current?.focus({ preventScroll: true });
        }}>Danh sách đơn hàng</button>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}

      <section id="admin-tong-quan" className="admin-statistics" aria-label="Tổng quan đơn hàng">
        {statistics.map((stat) => (
          <article className="admin-stat-card" key={stat.label}>
            <h2>{stat.label}</h2>
            <p className="admin-stat-value">{stat.value}</p>
            <span className={'admin-stat-note admin-stat-' + stat.tone}>{stat.note}</span>
          </article>
        ))}
      </section>

      <section id="admin-don-hang" className="admin-orders-panel" aria-labelledby="admin-orders-title">
        <div className="admin-table-toolbar">
          <h2 id="admin-orders-title">DANH SÁCH ĐƠN HÀNG</h2>
          <div className="admin-table-filters">
            <label className="admin-search">
              <span className="sr-only">Tìm mã đơn hàng</span>
              <span aria-hidden="true">⌕</span>
              <input ref={searchRef} type="search" placeholder="Tìm mã đơn hàng…" value={query} onChange={(event) => updateFilters('q', event.target.value)} />
            </label>
            <label>
              <span className="sr-only">Lọc theo trạng thái</span>
              <select aria-label="Lọc theo trạng thái" value={status} onChange={(event) => updateFilters('trangThai', event.target.value)}>
                <option value="">Tất cả trạng thái</option>
                {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="admin-table-scroll" role="region" aria-label="Bảng đơn hàng, cuộn ngang trên màn hình nhỏ" tabIndex={0}>
          <table className="admin-orders-table">
            <caption className="sr-only">Danh sách đơn hàng</caption>
            <thead><tr><th scope="col">MÃ ĐƠN</th><th scope="col">KHÁCH HÀNG</th><th scope="col">NGÀY ĐẶT</th><th scope="col">TỔNG TIỀN</th><th scope="col">TRẠNG THÁI</th><th scope="col">THAO TÁC</th></tr></thead>
            <tbody>
              {data.items.map((order) => (
                <tr key={order.id}>
                  <th scope="row"><button className="admin-text-button" type="button" onClick={() => setSelectedOrder(order)}>#{order.id}</button></th>
                  <td>{order.customerName}</td>
                  <td className="admin-order-date"><time dateTime={order.createdAt}>{formatDate(order.createdAt)}</time></td>
                  <td className="admin-order-total">{formatMoney(order.totalAmount)}</td>
                  <td><OrderStatus status={order.status} /></td>
                  <td><button className="admin-text-button" type="button" onClick={() => setSelectedOrder(order)} aria-label={'Xem đơn hàng ' + order.id}>Xem / Sửa</button></td>
                </tr>
              ))}
              {!loading && !data.items.length && (
                <tr><td className="admin-empty-state" colSpan={6}>
                  <p>Không tìm thấy đơn hàng phù hợp.</p>
                  <button className="admin-text-button" type="button" onClick={() => setParams({}, { replace: true })}>Xóa bộ lọc</button>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="admin-table-footer">
          <p role="status">{loading ? 'Đang tải…' : `Hiển thị ${data.items.length} trên ${data.totalCount} đơn hàng`}</p>
          <nav className="admin-pagination" aria-label="Phân trang đơn hàng">
            <span>Trang {page} / {pageCount}</span>
            <button type="button" disabled={page <= 1} aria-label="Trang trước" onClick={() => updateFilters('trang', String(page - 1))}>‹</button>
            <button type="button" aria-current="page" aria-label={'Trang ' + page}>{page}</button>
            <button type="button" disabled={page >= pageCount} aria-label="Trang sau" onClick={() => updateFilters('trang', String(page + 1))}>›</button>
          </nav>
        </div>
      </section>

      <dialog className="admin-order-dialog" ref={dialogRef} aria-labelledby="admin-detail-title" onClose={() => { setSelectedOrder(null); setActionError(''); }}>
        {selectedOrder && (
          <>
            <div className="admin-dialog-heading"><h2 id="admin-detail-title">Đơn hàng #{selectedOrder.id}</h2><button type="button" className="admin-dialog-close" aria-label="Đóng chi tiết" onClick={() => dialogRef.current.close()}>×</button></div>
            <dl className="admin-order-details">
              <div><dt>Khách hàng</dt><dd>{selectedOrder.customerName}</dd></div>
              <div><dt>Người nhận</dt><dd>{selectedOrder.receiverName} · {selectedOrder.receiverPhone}</dd></div>
              <div><dt>Địa chỉ giao hàng</dt><dd>{selectedOrder.shippingAddress}</dd></div>
              <div><dt>Ngày đặt</dt><dd>{formatDate(selectedOrder.createdAt)}</dd></div>
              <div><dt>Thanh toán</dt><dd>{selectedOrder.paymentMethod}</dd></div>
              <div><dt>Tổng tiền</dt><dd>{formatMoney(selectedOrder.totalAmount)}</dd></div>
              <div><dt>Trạng thái</dt><dd><OrderStatus status={selectedOrder.status} /></dd></div>
            </dl>
            <ul>
              {selectedOrder.items.map((item) => <li key={item.productId}>{item.productTitle} × {item.quantity} — {formatMoney(item.subTotal)}</li>)}
            </ul>
            {actionError && <p className="admin-error" role="alert">{actionError}</p>}
            <div className="admin-dialog-actions">
              {(nextStatuses[selectedOrder.status] ?? []).map((next) => (
                <button key={next} type="button" className={next === 'cancelled' ? 'admin-text-button' : 'primary-button'} onClick={() => changeStatus(next)}>{actionLabels[next]}</button>
              ))}
              <button className="admin-text-button" type="button" onClick={() => dialogRef.current.close()}>Đóng</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}