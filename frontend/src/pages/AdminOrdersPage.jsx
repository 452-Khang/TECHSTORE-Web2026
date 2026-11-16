import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminPreviewOrders } from '../data/adminPreviewOrders.js';
import './admin.css';

const statuses = {
  pending: 'Chờ xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};
const money = new Intl.NumberFormat('vi-VN');
const formatMoney = (value) => money.format(value) + ' ₫';
const formatDate = (value) => value.split('-').reverse().join('/');
const pageSize = 10;

function OrderStatus({ status }) {
  return <span className={'admin-status admin-status-' + status}>{statuses[status]}</span>;
}

// AI-assisted [AI-07]: Bản mẫu giao diện đơn hàng; chỉ API xác thực là dữ liệu thật.
export default function AdminOrdersPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const status = Object.hasOwn(statuses, params.get('trangThai')) ? params.get('trangThai') : '';
  const [selectedOrder, setSelectedOrder] = useState(null);
  const dialogRef = useRef(null);
  const searchRef = useRef(null);
  const filtered = adminPreviewOrders.filter((order) => (
    order.id.toLowerCase().includes(query.trim().replace(/^#/, '').toLowerCase())
    && (!status || order.status === status)
  ));
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const requestedPage = Number(params.get('trang'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, pageCount) : 1;
  const orders = filtered.slice((page - 1) * pageSize, page * pageSize);
  const completedTotal = adminPreviewOrders.filter((order) => order.status === 'completed').reduce((total, order) => total + order.total, 0);
  const statistics = [
    { label: 'TỔNG ĐƠN', value: adminPreviewOrders.length, note: 'Đơn hàng mẫu', tone: 'blue' },
    { label: 'CHỜ XÁC NHẬN', value: adminPreviewOrders.filter((order) => order.status === 'pending').length, note: 'Cần xử lý', tone: 'yellow' },
    { label: 'ĐANG GIAO', value: adminPreviewOrders.filter((order) => order.status === 'shipping').length, note: 'Đang hoạt động', tone: 'blue' },
    { label: 'DOANH THU', value: formatMoney(completedTotal), note: 'Đơn hoàn thành mẫu', tone: 'blue' },
  ];

  useEffect(() => {
    document.title = 'Quản lý đơn hàng | TECHSTORE Admin';
    return () => { document.title = 'TECHSTORE'; };
  }, []);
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
      <p className="admin-preview-note">Bản mẫu giao diện · Dữ liệu đơn hàng minh họa, chưa kết nối dữ liệu cửa hàng.</p>

      <section id="admin-tong-quan" className="admin-statistics" aria-label="Tổng quan đơn hàng minh họa">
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
            <caption className="sr-only">Danh sách đơn hàng minh họa theo wireframe TechStore</caption>
            <thead><tr><th scope="col">MÃ ĐƠN</th><th scope="col">KHÁCH HÀNG</th><th scope="col">NGÀY ĐẶT</th><th scope="col">TỔNG TIỀN</th><th scope="col">TRẠNG THÁI</th><th scope="col">THAO TÁC</th></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <th scope="row"><button className="admin-text-button" type="button" onClick={() => setSelectedOrder(order)}>#{order.id}</button></th>
                  <td>{order.customer}</td>
                  <td className="admin-order-date"><time dateTime={order.date}>{formatDate(order.date)}</time></td>
                  <td className="admin-order-total">{formatMoney(order.total)}</td>
                  <td><OrderStatus status={order.status} /></td>
                  <td><button className="admin-text-button" type="button" onClick={() => setSelectedOrder(order)} aria-label={'Xem đơn hàng ' + order.id}>Xem chi tiết</button></td>
                </tr>
              ))}
              {!orders.length && (
                <tr><td className="admin-empty-state" colSpan={6}>
                  <p>Không tìm thấy đơn hàng phù hợp.</p>
                  <button className="admin-text-button" type="button" onClick={() => setParams({}, { replace: true })}>Xóa bộ lọc</button>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="admin-table-footer">
          <p role="status">Hiển thị {orders.length} trên {filtered.length} đơn hàng mẫu</p>
          <nav className="admin-pagination" aria-label="Phân trang đơn hàng">
            <span>Trang {page} / {pageCount}</span>
            <button type="button" disabled={page <= 1} aria-label="Trang trước" onClick={() => updateFilters('trang', String(page - 1))}>‹</button>
            <button type="button" aria-current="page" aria-label={'Trang ' + page}>{page}</button>
            <button type="button" disabled={page >= pageCount} aria-label="Trang sau" onClick={() => updateFilters('trang', String(page + 1))}>›</button>
          </nav>
        </div>
      </section>

      <dialog className="admin-order-dialog" ref={dialogRef} aria-labelledby="admin-detail-title" onClose={() => setSelectedOrder(null)}>
        {selectedOrder && (
          <>
            <div className="admin-dialog-heading"><h2 id="admin-detail-title">Đơn hàng #{selectedOrder.id}</h2><button type="button" className="admin-dialog-close" aria-label="Đóng chi tiết" onClick={() => dialogRef.current.close()}>×</button></div>
            <p className="admin-preview-note">Đơn hàng minh họa · Chỉ xem thông tin</p>
            <dl className="admin-order-details">
              <div><dt>Khách hàng</dt><dd>{selectedOrder.customer}</dd></div>
              <div><dt>Ngày đặt</dt><dd>{formatDate(selectedOrder.date)}</dd></div>
              <div><dt>Tổng tiền</dt><dd>{formatMoney(selectedOrder.total)}</dd></div>
              <div><dt>Trạng thái</dt><dd><OrderStatus status={selectedOrder.status} /></dd></div>
            </dl>
            <form method="dialog"><button className="primary-button" type="submit">Đóng</button></form>
          </>
        )}
      </dialog>
    </>
  );
}
