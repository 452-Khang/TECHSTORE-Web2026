import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuthSession } from '../services/authSession.js';
import { confirmAdminCodPayment, getAdminOrders, getAdminOrderSummary, updateAdminOrderStatus } from '../services/adminOrdersApi.js';
import { orderStatusLabel, orderStatusLabels, paymentStatusLabel } from '../services/orderStatus.js';
import { paymentMethodLabel } from '../services/checkoutApi.js';


// Khớp máy trạng thái ở AdminOrderService: không đi ngược.
const nextStatuses = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['completed', 'cancelled'],
};
const actionLabels = {
  confirmed: 'Xác nhận đơn hàng',
  shipping: 'Chuyển sang Đang giao',
  completed: 'Hoàn thành đơn',
  cancelled: 'Hủy đơn',
};
const money = new Intl.NumberFormat('vi-VN');
const formatMoney = (value) => money.format(value) + ' ₫';
const formatDate = (value) => new Date(value).toLocaleDateString('vi-VN');

function OrderStatus({ status }) {
  return <span className={`admin-status admin-status-${status}
    override:inline-block override:min-w-[126px] override:text-center override:text-[length:11px] override:[line-height:16px]
    override:[padding:7px_12px_7px_12px] override:[border-radius:100px]
    override:[&:where(.admin-status-pending)]:text-[color:#92400e] override:[&:where(.admin-status-pending)]:[background:#fef3c7]
    override:[&:where(.admin-status-confirmed)]:text-indigo-800 override:[&:where(.admin-status-confirmed)]:bg-indigo-50
    override:[&:where(.admin-status-shipping)]:text-[color:#1e40af] override:[&:where(.admin-status-shipping)]:[background:#eef4ff]
    override:[&:where(.admin-status-delivered)]:text-teal-800 override:[&:where(.admin-status-delivered)]:bg-teal-100
    override:[&:where(.admin-status-completed)]:text-[color:#166534] override:[&:where(.admin-status-completed)]:[background:#dcfce7]
    override:[&:where(.admin-status-cancelled)]:text-[color:#991b1b] override:[&:where(.admin-status-cancelled)]:[background:#fee2e2]
    override:[&:where(.admin-status-returned)]:text-orange-800 override:[&:where(.admin-status-returned)]:bg-orange-100
  `}>{orderStatusLabel(status)}</span>;
}

export default function AdminOrdersPage() {
  const session = useAuthSession();
  const token = session?.token;
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const statusParam = params.get('trangThai');
  const status = Object.hasOwn(orderStatusLabels, statusParam) ? statusParam : '';
  const requestedPage = Number(params.get('trang'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [data, setData] = useState({ items: [], totalCount: 0, page: 1, pageSize: 10 });
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [savingAction, setSavingAction] = useState(false);
  const actionInProgress = useRef(false);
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

  async function saveOrderAction(action) {
    if (!selectedOrder || actionInProgress.current) return;
    const orderId = selectedOrder.id;
    actionInProgress.current = true;
    setSavingAction(true);
    setActionError('');
    try {
      const updated = await action(orderId);
      setSelectedOrder(current => current?.id === orderId ? updated : current);
      setReloadKey((key) => key + 1);
    } catch (e) {
      setActionError(e.message);
    } finally {
      actionInProgress.current = false;
      setSavingAction(false);
    }
  }

  function changeStatus(newStatus) {
    if (newStatus === 'cancelled' && !window.confirm('Bạn chắc chắn muốn hủy đơn hàng này? Tồn kho sẽ được hoàn lại.')) return;
    return saveOrderAction(id => updateAdminOrderStatus(token, id, newStatus));
  }

  function confirmCodPayment() {
    if (!window.confirm(`Xác nhận đã thu ${formatMoney(selectedOrder.totalAmount)} cho đơn COD #${selectedOrder.id}?`)) return;
    return saveOrderAction(id => confirmAdminCodPayment(token, id));
  }

  const isCod = selectedOrder?.paymentMethod === 'COD';
  const codPaid = isCod && selectedOrder.paymentStatus === 'paid';
  const canConfirmCod = isCod && selectedOrder.paymentStatus === 'unpaid'
    && ['shipping', 'delivered', 'completed'].includes(selectedOrder.status);
  const statusActions = (nextStatuses[selectedOrder?.status] ?? []).filter(next => next !== 'cancelled' || !codPaid);

  const pageCount = Math.max(1, Math.ceil(data.totalCount / data.pageSize));
  const statistics = [
    { label: 'TỔNG ĐƠN', value: summary?.totalOrders ?? '—', note: 'Tất cả đơn', tone: 'blue' },
    { label: 'CHỜ XÁC NHẬN', value: summary?.pending ?? '—', note: 'Cần xử lý', tone: 'yellow' },
    { label: 'ĐANG GIAO', value: summary?.shipping ?? '—', note: 'Đang hoạt động', tone: 'blue' },
    { label: 'DOANH THU', value: summary ? formatMoney(summary.revenue) : '—', note: 'Đơn hoàn thành', tone: 'blue' },
  ];

  return (
    <>
      <div className={`
admin-page-heading
  override:flex override:items-start override:justify-between override:[gap:20px] override:[&_h1]:text-[length:26px] override:[&_h1]:[line-height:36px]
  override:[&_h1]:[font-weight:700] override:[&_h1]:[--tw-tracking:-.6px] override:[&_h1]:tracking-[-.6px] override:[&_p]:mt-[3px] override:[&_p]:[line-height:22px]
  override:[&_p]:text-[color:var(--color-muted)] override:max-767:flex-wrap override:max-767:[gap:16px] override:max-767:[&_h1]:text-[length:23px]
  override:max-767:[&_h1]:[line-height:32px] override:max-767:[&_p]:text-[length:13px]
`}>
        <div>
          <h1>QUẢN LÝ ĐƠN HÀNG</h1>
          <p>Theo dõi, xác nhận và cập nhật trạng thái đơn</p>
        </div>
        <button className={`
primary-button admin-list-button
  component:inline-flex component:min-h-[44px] component:items-center component:justify-center component:text-[length:14px] component:text-[color:white]
  component:[line-height:22px] component:[font-weight:600] component:[transition:background_.15s] component:[padding:11px_24px_11px_24px] component:[border-radius:7px]
  component:[border:1px_solid_transparent] component:[gap:12px] component:[background:#242424] component:[&:hover]:[background:#414141] component:[&:disabled]:[cursor:wait]
  component:[&:disabled]:opacity-[.65] component:[.hero-copy_&]:mt-[28px] component:[.hero-copy_&]:min-h-[42px] component:[.hero-copy_&]:text-[length:12px]
  component:[.hero-copy_&]:[padding:9px_14px_9px_14px] component:[.catalog-filters_&]:mt-[4px] component:[.catalog-filters_&]:min-h-[40px]
  component:[.catalog-filters_&]:text-[length:13px] component:[.catalog-filters_&]:[padding:8px_12px_8px_12px] component:[.catalog-empty_&]:mt-[24px]
  component:[.integration-panel_&]:mt-[28px] component:[.cart-empty_>_&]:min-w-[220px] component:[.cart-empty_>_&]:text-[length:13px]
  component:max-767:[.cart-empty_>_&]:w-full component:max-767:[.cart-empty_>_&]:min-w-0 override:[.cart-view_&]:min-h-[48px] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:text-[color:var(--cart-card)] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[font-weight:600]
  override:[.cart-view_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.cart-view_&]:[border-radius:10px]
  override:[.cart-view_&]:[border:1px_solid_var(--cart-brand)] override:[.cart-view_&]:[background:var(--cart-brand)]
  override:[.cart-view_&:hover:enabled]:[border-color:var(--cart-brand-hover)] override:[.cart-view_&:hover:enabled]:[background:var(--cart-brand-hover)]
  override:[.cart-view_a&:hover]:[border-color:var(--cart-brand-hover)] override:[.cart-view_a&:hover]:[background:var(--cart-brand-hover)]
  override:[.cart-view_&:active]:[transform:translateY(1px)] override:motion-reduce:[.cart-view_&:active]:[transform:none] override:[.co-page_&]:min-h-[48px]
  override:[.co-page_&]:text-[length:14px] override:[.co-page_&]:text-[color:var(--co-card)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:[font-weight:600]
  override:[.co-page_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.co-page_&]:[padding:11px_16px_11px_16px]
  override:[.co-page_&]:[border-radius:10px] override:[.co-page_&]:[border:1px_solid_var(--co-brand)] override:[.co-page_&]:[background:var(--co-brand)]
  override:[.co-page_&:hover:enabled]:text-[color:var(--co-card)] override:[.co-page_&:hover:enabled]:[border-color:var(--co-brand-hover)]
  override:[.co-page_&:hover:enabled]:[background:var(--co-brand-hover)] override:[.co-page_a&:hover]:text-[color:var(--co-card)]
  override:[.co-page_a&:hover]:[border-color:var(--co-brand-hover)] override:[.co-page_a&:hover]:[background:var(--co-brand-hover)]
  override:[.co-page_&:active:enabled]:[transform:translateY(1px)] override:[.co-page_&:disabled]:[cursor:not-allowed]
  override:[.co-page_&:disabled]:text-[color:var(--co-disabled)] override:[.co-page_&:disabled]:opacity-[1] override:[.co-page_&:disabled]:[border-color:var(--co-border)]
  override:[.co-page_&:disabled]:[background:var(--co-surface)] override:motion-reduce:[.co-page_&:active:enabled]:[transform:none]
  override:[.admin-shell_&]:[background:var(--color-brand)] override:[.admin-access-page_&]:[background:var(--color-brand)]
  override:[.admin-shell_&:hover]:[background:#1d4ed8] override:[.admin-access-page_&:hover]:[background:#1d4ed8] override:min-h-[44px] override:whitespace-nowrap
  override:[padding:10px_24px_10px_24px] override:[.category-form-actions_&]:[padding:10px_18px_10px_18px] override:[.product-actions_&]:[padding:10px_16px_10px_16px]
  override:[.product-actions_&]:[border-radius:7px] override:[.admin-users-search_&]:min-h-[40px] override:[.admin-users-search_&]:text-[length:13px]
  override:[.admin-users-search_&]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&]:min-h-[44px] override:[.profile-card_&]:self-start
`} type="button" onClick={() => {
          document.getElementById('admin-don-hang')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          searchRef.current?.focus({ preventScroll: true });
        }}>Danh sách đơn hàng</button>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}

      <section id="admin-tong-quan" className={`
admin-statistics
  override:mt-[24px] override:grid override:[scroll-margin-top:24px] override:grid-cols-[repeat(4,_minmax(0,_1fr))] override:[gap:16px]
  override:max-1100:grid-cols-[repeat(2,_minmax(0,_1fr))] override:max-767:mt-[20px] override:max-767:[gap:12px]
`} aria-label="Tổng quan đơn hàng">
        {statistics.map((stat) => (
          <article className={`
admin-stat-card
  override:min-w-0 override:[padding:16px] override:[border-radius:12px] override:[border:1px_solid_var(--color-line)] override:[background:white]
  override:[&_h2]:text-[length:11px] override:[&_h2]:text-[color:#5c7090] override:[&_h2]:[line-height:18px] override:[&_h2]:[font-weight:600]
  override:max-767:[padding:12px]
`} key={stat.label}>
            <h2>{stat.label}</h2>
            <p className={`
admin-stat-value
  override:mt-[14px] override:mb-[14px] override:text-[length:clamp(21px,_2.2vw,_29px)] override:[overflow-wrap:anywhere] override:[line-height:36px]
  override:[font-weight:700] override:[--tw-tracking:-.5px] override:tracking-[-.5px] override:[.admin-stat-card:last-child_&]:text-[length:clamp(18px,_1.6vw,_25px)]
  override:max-767:mt-[10px] override:max-767:mb-[10px] override:max-767:text-[length:22px] override:max-767:[line-height:32px]
  override:max-767:[.admin-stat-card:last-child_&]:text-[length:18px] override:max-767:[.admin-stat-card:last-child_&]:[--tw-tracking:-.6px]
  override:max-767:[.admin-stat-card:last-child_&]:tracking-[-.6px] override:max-767:[.admin-stat-card:last-child_&]:whitespace-nowrap
`}>{stat.value}</p>
            <span className={('admin-stat-note admin-stat-' + stat.tone || '') + " override:[&:where(.admin-stat-card)]:min-w-0 override:[&:where(.admin-stat-card)]:[padding:16px] override:[&:where(.admin-stat-card)]:[border-radius:12px] override:[&:where(.admin-stat-card)]:[border:1px_solid_var(--color-line)] override:[&:where(.admin-stat-card)]:[background:white] override:[&:where(.admin-stat-card)_h2]:text-[length:11px] override:[&:where(.admin-stat-card)_h2]:text-[color:#5c7090] override:[&:where(.admin-stat-card)_h2]:[line-height:18px] override:[&:where(.admin-stat-card)_h2]:[font-weight:600] override:[&:where(.admin-stat-value)]:mt-[14px] override:[&:where(.admin-stat-value)]:mb-[14px] override:[&:where(.admin-stat-value)]:text-[length:clamp(21px,_2.2vw,_29px)] override:[&:where(.admin-stat-value)]:[overflow-wrap:anywhere] override:[&:where(.admin-stat-value)]:[line-height:36px] override:[&:where(.admin-stat-value)]:[font-weight:700] override:[&:where(.admin-stat-value)]:[--tw-tracking:-.5px] override:[&:where(.admin-stat-value)]:tracking-[-.5px] override:[.admin-stat-card:last-child_&:where(.admin-stat-value)]:text-[length:clamp(18px,_1.6vw,_25px)] override:inline-block override:max-w-full override:min-w-[114px] override:text-center override:text-[length:10px] override:[line-height:16px] override:[padding:5px_12px_5px_12px] override:[border-radius:100px] override:[&:where(.admin-stat-blue)]:text-[color:var(--color-brand)] override:[&:where(.admin-stat-blue)]:[background:#eef4ff] override:[&:where(.admin-stat-yellow)]:text-[color:#92400e] override:[&:where(.admin-stat-yellow)]:[background:#fef3c7] override:max-767:[&:where(.admin-stat-card)]:[padding:12px] override:max-767:[&:where(.admin-stat-value)]:mt-[10px] override:max-767:[&:where(.admin-stat-value)]:mb-[10px] override:max-767:[&:where(.admin-stat-value)]:text-[length:22px] override:max-767:[&:where(.admin-stat-value)]:[line-height:32px] override:max-767:[.admin-stat-card:last-child_&:where(.admin-stat-value)]:text-[length:18px] override:max-767:[.admin-stat-card:last-child_&:where(.admin-stat-value)]:[--tw-tracking:-.6px] override:max-767:[.admin-stat-card:last-child_&:where(.admin-stat-value)]:tracking-[-.6px] override:max-767:[.admin-stat-card:last-child_&:where(.admin-stat-value)]:whitespace-nowrap override:max-767:min-w-0 override:max-767:pl-[8px] override:max-767:pr-[8px]"}>{stat.note}</span>
          </article>
        ))}
      </section>

      <section id="admin-don-hang" className={`
admin-orders-panel
  override:mt-[36px] override:[scroll-margin-top:24px] override:[padding:20px] override:[border-radius:14px] override:[border:1px_solid_var(--color-line)]
  override:[background:white] override:max-767:mt-[24px] override:max-767:[padding:16px]
`} aria-labelledby="admin-orders-title">
        <div className={`
admin-table-toolbar
  override:flex override:flex-wrap override:items-center override:mb-[18px] override:justify-between override:[gap:18px] override:[&_h2]:text-[length:17px]
  override:[&_h2]:[line-height:26px] override:[&_h2]:[font-weight:700] override:max-767:[gap:14px]
`}>
          <h2 id="admin-orders-title">DANH SÁCH ĐƠN HÀNG</h2>
          <div className={`
admin-table-filters
  override:flex override:min-w-0 override:[gap:12px] override:[&_select]:h-[40px] override:[&_select]:w-[168px] override:[&_select]:[font-family:inherit]
  override:[&_select]:text-[length:12px] override:[&_select]:[font-weight:inherit] override:[&_select]:[font-style:inherit] override:[&_select]:[font-stretch:inherit]
  override:[&_select]:[font-variant:inherit] override:[&_select]:[line-height:inherit] override:[&_select]:[padding:0_10px_0_10px] override:[&_select]:[border-radius:7px]
  override:[&_select]:[border:1px_solid_var(--color-line)] override:[&_select]:[background:white] override:max-767:w-full override:max-767:flex-col
  override:max-767:[gap:10px] override:max-767:[&_select]:h-[44px] override:max-767:[&_select]:w-full
`}>
            <label className={`
admin-search
  override:flex override:h-[40px] override:w-[210px] override:min-w-0 override:items-center override:text-[color:var(--color-muted)] override:[padding:0_12px_0_12px]
  override:[border-radius:7px] override:[border:1px_solid_var(--color-line)] override:[gap:8px] override:[background:var(--color-surface)]
  override:[&:focus-within]:[outline:2px_solid_var(--color-brand)] override:[&:focus-within]:[outline-offset:2px] override:[&_input]:h-full override:[&_input]:w-full
  override:[&_input]:min-w-0 override:[&_input]:text-[length:12px] override:[&_input]:text-[color:var(--color-ink)] override:[&_input]:[outline:none]
  override:[&_input::placeholder]:text-[color:var(--color-muted)] override:[&_input::placeholder]:opacity-[1] override:max-767:h-[44px] override:max-767:w-full
  override:[.admin-users-search_&]:w-[270px] override:max-767:[.admin-users-search_&]:h-[44px] override:max-767:[.admin-users-search_&]:w-full
`}>
              <span className="sr-only">Tìm mã đơn hàng</span>
              <span aria-hidden="true">⌕</span>
              <input ref={searchRef} type="search" placeholder="Tìm mã đơn hàng…" value={query} onChange={(event) => updateFilters('q', event.target.value)} />
            </label>
            <label>
              <span className="sr-only">Lọc theo trạng thái</span>
              <select aria-label="Lọc theo trạng thái" value={status} onChange={(event) => updateFilters('trangThai', event.target.value)}>
                <option value="">Tất cả trạng thái</option>
                {Object.entries(orderStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="admin-table-scroll override:[overflow-x:auto] override:[border-radius:7px]" role="region" aria-label="Bảng đơn hàng, cuộn ngang trên màn hình nhỏ" tabIndex={0}>
          <table className={`
admin-orders-table
  override:w-full override:min-w-[720px] override:[border-collapse:collapse] override:text-left override:text-[length:12px] override:whitespace-nowrap
  override:[&_thead]:text-[length:10px] override:[&_thead]:text-[color:#5c7090] override:[&_thead]:[background:var(--color-surface)] override:[&_thead_th]:h-[45px]
  override:[&_thead_th]:[font-weight:600] override:[&_th]:[padding:14px] override:[&_td]:[padding:14px] override:[&_tbody_tr]:h-[70px]
  override:[&_tbody_tr]:[border-bottom-width:1px] override:[&_tbody_tr]:[border-bottom-style:solid] override:[&_tbody_tr]:[border-bottom-color:var(--color-line)]
  override:[&_tbody_th]:[font-weight:500]
`}>
            <caption className="sr-only">Danh sách đơn hàng</caption>
            <thead><tr><th scope="col">MÃ ĐƠN</th><th scope="col">KHÁCH HÀNG</th><th scope="col">NGÀY ĐẶT</th><th scope="col">TỔNG TIỀN</th><th scope="col">TRẠNG THÁI</th><th scope="col">THAO TÁC</th></tr></thead>
            <tbody>
              {data.items.map((order) => (
                <tr key={order.id}>
                  <th scope="row"><button className={`
admin-text-button
  override:inline-flex override:min-h-[40px] override:items-center override:text-left override:text-[color:var(--color-brand)] override:[&:hover]:underline-offset-[3px]
  override:[&:hover]:[text-decoration-line:underline] override:[&:hover]:[text-decoration-style:solid] override:[&:hover]:[text-decoration-color:currentColor]
  override:[&:hover]:[text-decoration-thickness:auto] override:[.admin-empty-state_&]:mt-[6px]
`} type="button" onClick={() => setSelectedOrder(order)}>#{order.id}</button></th>
                  <td>{order.customerName}</td>
                  <td className="admin-order-date override:text-[color:var(--color-muted)]"><time dateTime={order.createdAt}>{formatDate(order.createdAt)}</time></td>
                  <td className="admin-order-total override:[font-weight:600]">{formatMoney(order.totalAmount)}</td>
                  <td><OrderStatus status={order.status} /></td>
                  <td><button className={`
admin-text-button
  override:inline-flex override:min-h-[40px] override:items-center override:text-left override:text-[color:var(--color-brand)] override:[&:hover]:underline-offset-[3px]
  override:[&:hover]:[text-decoration-line:underline] override:[&:hover]:[text-decoration-style:solid] override:[&:hover]:[text-decoration-color:currentColor]
  override:[&:hover]:[text-decoration-thickness:auto] override:[.admin-empty-state_&]:mt-[6px]
`} type="button" onClick={() => setSelectedOrder(order)} aria-label={'Xem đơn hàng ' + order.id}>Xem / Sửa</button></td>
                </tr>
              ))}
              {!loading && !data.items.length && (
                <tr><td className="admin-empty-state override:h-[180px] override:text-center override:text-[color:var(--color-muted)]" colSpan={6}>
                  <p>Không tìm thấy đơn hàng phù hợp.</p>
                  <button className={`
admin-text-button
  override:inline-flex override:min-h-[40px] override:items-center override:text-left override:text-[color:var(--color-brand)] override:[&:hover]:underline-offset-[3px]
  override:[&:hover]:[text-decoration-line:underline] override:[&:hover]:[text-decoration-style:solid] override:[&:hover]:[text-decoration-color:currentColor]
  override:[&:hover]:[text-decoration-thickness:auto] override:[.admin-empty-state_&]:mt-[6px]
`} type="button" onClick={() => setParams({}, { replace: true })}>Xóa bộ lọc</button>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className={`
admin-table-footer
  override:flex override:flex-wrap override:items-center override:mt-[8px] override:justify-between override:text-[length:12px] override:text-[color:var(--color-muted)]
  override:[gap:12px] override:max-767:items-start
`}>
          <p role="status">{loading ? 'Đang tải…' : `Hiển thị ${data.items.length} trên ${data.totalCount} đơn hàng`}</p>
          <nav className={`
admin-pagination
  override:flex override:items-center override:[gap:4px] override:[&_>_span]:mr-[8px] override:[&_button]:min-h-[40px] override:[&_button]:min-w-[36px]
  override:[&_button]:[border-radius:6px] override:[&_button[aria-current]]:text-[color:var(--color-brand)] override:[&_button[aria-current]]:[background:var(--color-hero)]
  override:[&_button:disabled]:[cursor:not-allowed] override:[&_button:disabled]:opacity-[.4] override:max-767:ml-auto
`} aria-label="Phân trang đơn hàng">
            <span>Trang {page} / {pageCount}</span>
            <button type="button" disabled={page <= 1} aria-label="Trang trước" onClick={() => updateFilters('trang', String(page - 1))}>‹</button>
            <button type="button" aria-current="page" aria-label={'Trang ' + page}>{page}</button>
            <button type="button" disabled={page >= pageCount} aria-label="Trang sau" onClick={() => updateFilters('trang', String(page + 1))}>›</button>
          </nav>
        </div>
      </section>

      <dialog className={`
admin-order-dialog
  override:max-h-[calc(100dvh_-_48px)] override:w-[min(520px,_calc(100vw_-_32px))] override:[overflow-y:auto] override:text-[color:var(--color-ink)] override:[padding:24px]
  override:[margin:auto] override:[border-radius:14px] override:[border:1px_solid_var(--color-line)] override:[background:white]
  override:[&::backdrop]:[background:#11182788] override:[&_form]:text-right
`} ref={dialogRef} aria-labelledby="admin-detail-title" onCancel={event => { if (savingAction) event.preventDefault(); }}
        onClose={() => { setSelectedOrder(null); setActionError(''); }}>
        {selectedOrder && (
          <>
            <div className={`
admin-dialog-heading
  override:flex override:items-center override:justify-between override:[gap:16px] override:[&_h2]:text-[length:20px] override:[&_h2]:[line-height:30px]
  override:[&_h2]:[font-weight:700]
`}><h2 id="admin-detail-title">Đơn hàng #{selectedOrder.id}</h2><button type="button" className="admin-dialog-close override:min-h-[44px] override:min-w-[44px] override:text-[length:28px] override:[border-radius:6px] override:[&:hover]:[background:var(--color-surface)]" aria-label="Đóng chi tiết" disabled={savingAction} onClick={() => dialogRef.current.close()}>×</button></div>
            <dl className={`
admin-order-details
  override:mt-[24px] override:mb-[24px] override:grid override:[gap:16px] override:[&_>_div]:flex override:[&_>_div]:flex-wrap override:[&_>_div]:items-center
  override:[&_>_div]:justify-between override:[&_>_div]:[gap:8px] override:[&_dt]:text-[color:var(--color-muted)] override:[&_dd]:[font-weight:500]
`}>
              <div><dt>Khách hàng</dt><dd>{selectedOrder.customerName}</dd></div>
              <div><dt>Người nhận</dt><dd>{selectedOrder.receiverName} · {selectedOrder.receiverPhone}</dd></div>
              <div><dt>Địa chỉ giao hàng</dt><dd>{selectedOrder.shippingAddress}</dd></div>
              <div><dt>Ngày đặt</dt><dd>{formatDate(selectedOrder.createdAt)}</dd></div>
              <div><dt>Phương thức thanh toán</dt><dd>{paymentMethodLabel[selectedOrder.paymentMethod] ?? selectedOrder.paymentMethod}</dd></div>
              <div><dt>Trạng thái thanh toán</dt><dd role="status">{paymentStatusLabel(selectedOrder.paymentStatus)}</dd></div>
              <div><dt>Tổng tiền</dt><dd>{formatMoney(selectedOrder.totalAmount)}</dd></div>
              <div><dt>Trạng thái</dt><dd><OrderStatus status={selectedOrder.status} /></dd></div>
            </dl>
            <ul>
              {selectedOrder.items.map((item) => <li key={item.productId}>{item.productTitle} × {item.quantity} — {formatMoney(item.subTotal)}</li>)}
            </ul>
            {actionError && <p className="admin-error" role="alert">{actionError}</p>}
            <fieldset className="admin-dialog-actions override:flex override:flex-wrap override:items-center override:gap-3" aria-label="Thao tác đơn hàng" disabled={savingAction}>
              {canConfirmCod && <button type="button" onClick={confirmCodPayment}
                className="override:min-h-11 override:rounded-md override:bg-blue-600 override:px-4 override:py-2 override:text-sm override:font-semibold override:text-white override:hover:bg-blue-700 override:disabled:opacity-60">
                Xác nhận đã thu tiền COD
              </button>}
              {statusActions.map((next) => (
                <button key={next} type="button" className={(next === 'cancelled' ? 'admin-text-button' : 'primary-button' || '') + " component:[&:where(.primary-button)]:inline-flex component:[&:where(.primary-button)]:min-h-[44px] component:[&:where(.primary-button)]:items-center component:[&:where(.primary-button)]:justify-center component:[&:where(.primary-button)]:text-[length:14px] component:[&:where(.primary-button)]:text-[color:white] component:[&:where(.primary-button)]:[line-height:22px] component:[&:where(.primary-button)]:[font-weight:600] component:[&:where(.primary-button)]:[transition:background_.15s] component:[&:where(.primary-button)]:[padding:11px_24px_11px_24px] component:[&:where(.primary-button)]:[border-radius:7px] component:[&:where(.primary-button)]:[border:1px_solid_transparent] component:[&:where(.primary-button)]:[gap:12px] component:[&:where(.primary-button)]:[background:#242424] component:[&:where(.primary-button):hover]:[background:#414141] component:[&:where(.primary-button):disabled]:[cursor:wait] component:[&:where(.primary-button):disabled]:opacity-[.65] component:[.hero-copy_&:where(.primary-button)]:mt-[28px] component:[.hero-copy_&:where(.primary-button)]:min-h-[42px] component:[.hero-copy_&:where(.primary-button)]:text-[length:12px] component:[.hero-copy_&:where(.primary-button)]:[padding:9px_14px_9px_14px] component:[.catalog-filters_&:where(.primary-button)]:mt-[4px] component:[.catalog-filters_&:where(.primary-button)]:min-h-[40px] component:[.catalog-filters_&:where(.primary-button)]:text-[length:13px] component:[.catalog-filters_&:where(.primary-button)]:[padding:8px_12px_8px_12px] component:[.catalog-empty_&:where(.primary-button)]:mt-[24px] component:[.integration-panel_&:where(.primary-button)]:mt-[28px] component:[.cart-empty_>_&:where(.primary-button)]:min-w-[220px] component:[.cart-empty_>_&:where(.primary-button)]:text-[length:13px] component:max-767:[.cart-empty_>_&:where(.primary-button)]:w-full component:max-767:[.cart-empty_>_&:where(.primary-button)]:min-w-0 override:[.cart-view_&:where(.primary-button)]:min-h-[48px] override:[.cart-view_&:where(.primary-button)]:text-[length:14px] override:[.cart-view_&:where(.primary-button)]:text-[color:var(--cart-card)] override:[.cart-view_&:where(.primary-button)]:[line-height:24px] override:[.cart-view_&:where(.primary-button)]:[font-weight:600] override:[.cart-view_&:where(.primary-button)]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.cart-view_&:where(.primary-button)]:[border-radius:10px] override:[.cart-view_&:where(.primary-button)]:[border:1px_solid_var(--cart-brand)] override:[.cart-view_&:where(.primary-button)]:[background:var(--cart-brand)] override:[.cart-view_&:where(.primary-button):hover:enabled]:[border-color:var(--cart-brand-hover)] override:[.cart-view_&:where(.primary-button):hover:enabled]:[background:var(--cart-brand-hover)] override:[.cart-view_a&:where(.primary-button):hover]:[border-color:var(--cart-brand-hover)] override:[.cart-view_a&:where(.primary-button):hover]:[background:var(--cart-brand-hover)] override:[.cart-view_&:where(.primary-button):active]:[transform:translateY(1px)] override:motion-reduce:[.cart-view_&:where(.primary-button):active]:[transform:none] override:[.co-page_&:where(.primary-button)]:min-h-[48px] override:[.co-page_&:where(.primary-button)]:text-[length:14px] override:[.co-page_&:where(.primary-button)]:text-[color:var(--co-card)] override:[.co-page_&:where(.primary-button)]:[line-height:24px] override:[.co-page_&:where(.primary-button)]:[font-weight:600] override:[.co-page_&:where(.primary-button)]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.co-page_&:where(.primary-button)]:[padding:11px_16px_11px_16px] override:[.co-page_&:where(.primary-button)]:[border-radius:10px] override:[.co-page_&:where(.primary-button)]:[border:1px_solid_var(--co-brand)] override:[.co-page_&:where(.primary-button)]:[background:var(--co-brand)] override:[.co-page_&:where(.primary-button):hover:enabled]:text-[color:var(--co-card)] override:[.co-page_&:where(.primary-button):hover:enabled]:[border-color:var(--co-brand-hover)] override:[.co-page_&:where(.primary-button):hover:enabled]:[background:var(--co-brand-hover)] override:[.co-page_a&:where(.primary-button):hover]:text-[color:var(--co-card)] override:[.co-page_a&:where(.primary-button):hover]:[border-color:var(--co-brand-hover)] override:[.co-page_a&:where(.primary-button):hover]:[background:var(--co-brand-hover)] override:[.co-page_&:where(.primary-button):active:enabled]:[transform:translateY(1px)] override:[.co-page_&:where(.primary-button):disabled]:[cursor:not-allowed] override:[.co-page_&:where(.primary-button):disabled]:text-[color:var(--co-disabled)] override:[.co-page_&:where(.primary-button):disabled]:opacity-[1] override:[.co-page_&:where(.primary-button):disabled]:[border-color:var(--co-border)] override:[.co-page_&:where(.primary-button):disabled]:[background:var(--co-surface)] override:motion-reduce:[.co-page_&:where(.primary-button):active:enabled]:[transform:none] override:[.admin-shell_&:where(.primary-button)]:[background:var(--color-brand)] override:[.admin-access-page_&:where(.primary-button)]:[background:var(--color-brand)] override:[.admin-shell_&:where(.primary-button):hover]:[background:#1d4ed8] override:[.admin-access-page_&:where(.primary-button):hover]:[background:#1d4ed8] override:[&:where(.admin-text-button)]:inline-flex override:[&:where(.admin-text-button)]:min-h-[40px] override:[&:where(.admin-text-button)]:items-center override:[&:where(.admin-text-button)]:text-left override:[&:where(.admin-text-button)]:text-[color:var(--color-brand)] override:[&:where(.admin-text-button):hover]:underline-offset-[3px] override:[&:where(.admin-text-button):hover]:[text-decoration-line:underline] override:[&:where(.admin-text-button):hover]:[text-decoration-style:solid] override:[&:where(.admin-text-button):hover]:[text-decoration-color:currentColor] override:[&:where(.admin-text-button):hover]:[text-decoration-thickness:auto] override:[.admin-empty-state_&:where(.admin-text-button)]:mt-[6px] override:[.category-form-actions_&:where(.primary-button)]:[padding:10px_18px_10px_18px] override:[.product-actions_&:where(.primary-button)]:[padding:10px_16px_10px_16px] override:[.product-actions_&:where(.primary-button)]:[border-radius:7px] override:[.admin-users-search_&:where(.primary-button)]:min-h-[40px] override:[.admin-users-search_&:where(.primary-button)]:text-[length:13px] override:[.admin-users-search_&:where(.primary-button)]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&:where(.primary-button)]:min-h-[44px] override:[.profile-card_&:where(.primary-button)]:self-start"} onClick={() => changeStatus(next)}>{actionLabels[next]}</button>
              ))}
              <button className={`
admin-text-button
  override:inline-flex override:min-h-[40px] override:items-center override:text-left override:text-[color:var(--color-brand)] override:[&:hover]:underline-offset-[3px]
  override:[&:hover]:[text-decoration-line:underline] override:[&:hover]:[text-decoration-style:solid] override:[&:hover]:[text-decoration-color:currentColor]
  override:[&:hover]:[text-decoration-thickness:auto] override:[.admin-empty-state_&]:mt-[6px]
`} type="button" onClick={() => dialogRef.current.close()}>Đóng</button>
            </fieldset>
          </>
        )}
      </dialog>
    </>
  );
}
