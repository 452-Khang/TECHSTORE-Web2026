import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import { clearAuthSession, useAuthSession } from '../services/authSession.js';
import { getAdminStatistics } from '../services/adminStatisticsApi.js';
import { money } from '../services/cartPresentation.js';
import { orderStatusLabels } from '../services/orderStatus.js';
import '../styles/admin-statistics.css';

const number = value => value.toLocaleString('vi-VN');
const statusColors = { pending: '#f59e0b', confirmed: '#3b82f6', shipping: '#8b5cf6', delivered: '#06b6d4', completed: '#10b981', cancelled: '#ef4444', returned: '#94a3b8' };
const colorFor = code => Object.hasOwn(statusColors, code) ? statusColors[code] : '#64748b';
const monthText = item => `${String(item.month).padStart(2, '0')}/${item.year}`;
function compactMoney(value) {
  const units = [[1e12, 'nghìn tỷ'], [1e9, 'tỷ'], [1e6, 'triệu'], [1e3, 'nghìn']];
  const [divisor, label] = units.find(([min]) => value >= min) || [1, ''];
  return `${(value / divisor).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}${label ? ` ${label}` : ''}`;
}

function RevenueChart({ months }) {
  const [selected, setSelected] = useState(11);
  const barsRef = useRef(null);
  const maximum = Math.max(...months.map(item => item.revenue));
  const magnitude = maximum ? 10 ** Math.floor(Math.log10(maximum)) : 1;
  const ceiling = Math.max(4, Math.ceil(maximum / magnitude) * magnitude);
  const current = months[selected];
  function move(event, index) {
    const next = event.key === 'ArrowLeft' ? Math.max(0, index - 1) : event.key === 'ArrowRight' ? Math.min(11, index + 1) : null;
    if (next == null) return;
    event.preventDefault(); setSelected(next); barsRef.current.querySelectorAll('button')[next].focus();
  }
  return <>
    <div className="ast-chart-description"><span><i /> Doanh thu đơn hoàn thành</span><p className="ast-month-detail" role="status" aria-live="polite">Tháng {monthText(current)}<strong>{money(current.revenue)}</strong></p></div>
    <div className="ast-revenue-plot" aria-label="Biểu đồ doanh thu 12 tháng">
      <div className="ast-y-axis" aria-hidden="true">{[1, .75, .5, .25, 0].map(ratio => <span key={ratio}>{compactMoney(ceiling * ratio)}</span>)}</div>
      <div className="ast-plot-content"><div className="ast-chart-grid" aria-hidden="true">{[0, 1, 2, 3, 4].map(line => <span key={line} />)}</div>
        <ol className="ast-revenue-bars" ref={barsRef}>{months.map((item, index) => <li key={`${item.year}-${item.month}`}>
          <button type="button" className={`ast-month-bar${index === selected ? ' is-selected' : ''}`} data-month={`${item.year}-${item.month}`}
            aria-label={`Tháng ${monthText(item)}: ${money(item.revenue)}`} aria-pressed={index === selected}
            onMouseEnter={() => setSelected(index)} onFocus={() => setSelected(index)} onClick={() => setSelected(index)} onKeyDown={event => move(event, index)}>
            <span className="ast-bar-fill" style={{ height: `${item.revenue / ceiling * 100}%` }} /><span className="ast-month-label" aria-hidden="true">{String(item.month).padStart(2, '0')}</span>
          </button></li>)}</ol>
      </div>
    </div>
    <div className="ast-chart-caption"><span>Đơn vị: đồng (₫)</span><span>Tháng</span></div>
    {maximum === 0 && <p className="ast-zero-note">Chưa có doanh thu từ đơn hoàn thành trong kỳ này.</p>}
    <details className="ast-data-table"><summary>Xem bảng số liệu theo tháng</summary><div className="ast-data-scroll"><table><caption className="ast-sr-only">Doanh thu 12 tháng theo ngày hoàn thành đơn (UTC)</caption><thead><tr><th scope="col">Tháng</th><th scope="col">Doanh thu</th></tr></thead><tbody>{months.map(item => <tr key={monthText(item)}><th scope="row">{monthText(item)}</th><td>{money(item.revenue)}</td></tr>)}</tbody></table></div></details>
  </>;
}

function OrdersByStatus({ statuses }) {
  const total = statuses.reduce((sum, item) => sum + item.count, 0);
  let progress = 0;
  const stops = statuses.filter(item => item.count > 0).map(item => {
    const start = progress; progress += item.count / total * 100;
    return `${colorFor(item.code)} ${start}% ${progress}%`;
  });
  return <div className="ast-status-content">
    <div className="ast-donut" role="img" aria-label={`Tổng ${number(total)} đơn hàng. ${statuses.map(item => `${item.status}: ${number(item.count)}`).join('. ')}`}
      style={{ background: total ? `conic-gradient(${stops.join(',')})` : '#e9eef5' }}>
      <div className="ast-donut-center"><strong>{number(total)}</strong><span>Tổng đơn hàng</span></div>
    </div>
    <ul className="ast-status-list">{statuses.map(item => <li key={item.code}><span className="ast-status-dot" style={{ background: colorFor(item.code) }} />
      {Object.hasOwn(orderStatusLabels, item.code) ? <Link to={`/admin?trangThai=${encodeURIComponent(item.code)}#admin-don-hang`}>{item.status}</Link> : <span>{item.status}</span>}
      <strong>{number(item.count)}</strong><small>{(total ? item.count / total * 100 : 0).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%</small></li>)}</ul>
    {total === 0 && <p className="ast-zero-note">Chưa có đơn hàng để thống kê.</p>}
  </div>;
}

function TopProducts({ products }) {
  return products.length ? <ol className="ast-top-products">{products.map((product, index) => <li key={product.productId} data-top-product-id={product.productId}>
    <span className={`ast-product-rank${index === 0 ? ' is-first' : ''}`}>{index + 1}</span>
    <div className="ast-product-info"><strong>{product.productName}</strong><span>Mã sản phẩm #{product.productId}</span><div className="ast-product-track" aria-hidden="true"><i style={{ width: `${product.quantitySold / products[0].quantitySold * 100}%` }} /></div></div>
    <div className="ast-product-quantity"><strong>{number(product.quantitySold)}</strong><span>đã bán</span></div>
  </li>)}</ol> : <div className="ast-empty-products"><StoreIcon name="products" size={40} /><h3>Chưa có sản phẩm bán chạy</h3><p>Sản phẩm sẽ xuất hiện khi có đơn hàng hoàn thành.</p></div>;
}

export default function AdminStatisticsPage() {
  const token = useAuthSession()?.token;
  const [state, setState] = useState({ token, status: 'loading', data: null, error: '' });
  const [reload, setReload] = useState(0);
  const current = state.token === token ? state : { status: 'loading', data: null, error: '' };
  const loading = current.status === 'loading';
  const report = current.data;
  useEffect(() => { document.title = 'Thống kê | TECHSTORE Admin'; return () => { document.title = 'TECHSTORE'; }; }, []);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setState({ token, status: 'loading', data: null, error: '' });
    getAdminStatistics(token, controller.signal).then(data => {
      if (!controller.signal.aborted) setState({ token, status: 'ready', data, error: '' });
    }).catch(error => {
      if (controller.signal.aborted) return;
      if (error.status === 401) clearAuthSession(token);
      setState({ token, status: 'error', data: null, error: error.message });
    });
    return () => controller.abort();
  }, [token, reload]);
  const totalOrders = report?.ordersByStatus.reduce((sum, item) => sum + item.count, 0);
  const cards = [
    { label: 'Doanh thu 12 tháng', value: report ? money(report.monthlyRevenue.reduce((sum, item) => sum + item.revenue, 0)) : '—', note: 'Đơn hàng hoàn thành trong kỳ', icon: 'chart', tone: 'blue' },
    { label: 'Doanh thu tháng hiện tại', value: report ? money(report.monthlyRevenue[11].revenue) : '—', note: report ? `Tháng ${monthText(report.monthlyRevenue[11])}` : 'Theo ngày hoàn thành', icon: 'chart', tone: 'green' },
    { label: 'Tổng đơn hàng', value: report ? number(totalOrders) : '—', note: 'Toàn bộ lịch sử', icon: 'orders', tone: 'purple' },
    { label: 'Đơn hoàn thành', value: report ? number(report.ordersByStatus.find(item => item.code === 'completed').count) : '—', note: 'Toàn bộ lịch sử', icon: 'check', tone: 'amber' },
  ];
  return <div className="admin-statistics-page">
    <header className="ast-page-heading"><div><h1>THỐNG KÊ KINH DOANH</h1><p>Theo dõi doanh thu, sản phẩm bán chạy và tình hình đơn hàng.</p></div>
      <button type="button" className="ast-button ast-reload" disabled={loading} onClick={() => setReload(value => value + 1)}>{loading ? 'Đang tải…' : 'Tải lại dữ liệu'}</button></header>
    <div className="ast-report-meta"><span><i /> Báo cáo từ dữ liệu cửa hàng</span>{report && <time dateTime={report.periodEnd}>Cập nhật {new Date(report.periodEnd).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}</time>}</div>
    {current.error ? <section className="ast-error" role="alert"><StoreIcon name="chart" size={38} /><h2>Chưa tải được thống kê</h2><p>{current.error}</p><button type="button" className="ast-button" onClick={() => setReload(value => value + 1)}>Thử lại</button></section>
      : <>
        <div className="ast-summary" aria-label="Tổng quan kinh doanh" aria-busy={loading}>{cards.map(card => <article className={`ast-summary-card ast-tone-${card.tone}`} key={card.label}>
          <div className="ast-summary-label"><h2>{card.label}</h2><span><StoreIcon name={card.icon} size={20} /></span></div><strong className="ast-summary-value">{card.value}</strong><p>{card.note}</p>
        </article>)}</div>
        {loading ? <div className="ast-loading" role="status" aria-busy="true"><span className="ast-spinner" /><p>Đang tải dữ liệu thống kê…</p></div>
          : report && <>
            <section className="ast-panel ast-revenue-panel" aria-labelledby="ast-revenue-title"><div className="ast-panel-heading"><div><h2 id="ast-revenue-title">Doanh thu 12 tháng gần nhất</h2><p>Tính theo ngày hoàn thành đơn (UTC), sau giảm giá.</p></div><span className="ast-period">{monthText(report.monthlyRevenue[0])} – {monthText(report.monthlyRevenue[11])}</span></div><RevenueChart months={report.monthlyRevenue} /></section>
            <div className="ast-secondary-grid"><section className="ast-panel ast-products-panel" aria-labelledby="ast-products-title"><div className="ast-panel-heading"><div><h2 id="ast-products-title">Top 5 sản phẩm bán chạy</h2><p>Số lượng bán trong các đơn hoàn thành.</p></div><span className="ast-scope">Toàn bộ lịch sử</span></div><TopProducts products={report.topProducts} /></section>
              <section className="ast-panel ast-status-panel" aria-labelledby="ast-status-title"><div className="ast-panel-heading"><div><h2 id="ast-status-title">Đơn hàng theo trạng thái</h2><p>Chọn trạng thái để xem danh sách đơn.</p></div><span className="ast-scope">Toàn bộ lịch sử</span></div><OrdersByStatus statuses={report.ordersByStatus} /></section></div>
          </>}
      </>}
  </div>;
}
