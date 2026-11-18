import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuthSession } from '../services/authSession.js';
import UserService from '../services/UserService.js';
import './admin.css';

const formatDate = (value) => new Date(value).toLocaleDateString('vi-VN');

export default function AdminUsersPage() {
  const session = useAuthSession();
  const token = session?.token;
  const [params, setParams] = useSearchParams();
  const keyword = params.get('q') || '';
  const requestedPage = Number(params.get('trang'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const [data, setData] = useState({ items: [], totalCount: 0, page: 1, pageSize: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    document.title = 'Quản lý người dùng | TECHSTORE Admin';
    return () => { document.title = 'TECHSTORE'; };
  }, []);

  useEffect(() => {
    if (!token) return undefined;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    UserService.list(keyword, page, 10, token, controller.signal)
      .then(setData)
      .catch((cause) => { if (!controller.signal.aborted) setError(cause.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, keyword, page]);

  function updateFilter(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value); else next.delete(name);
    if (name !== 'trang') next.delete('trang');
    setParams(next, { replace: true });
  }

  async function toggleLock(user) {
    if (!token || busyId) return;
    setBusyId(user.id);
    setError('');
    try {
      await UserService.setLocked(user.id, !user.isLocked, token);
      setData((current) => ({
        ...current,
        items: current.items.map((item) => item.id === user.id
          ? { ...item, isLocked: !item.isLocked, role: !item.isLocked ? 'locked' : 'customer' }
          : item),
      }));
    } catch (cause) {
      setError(cause.message);
    } finally {
      setBusyId(null);
    }
  }

  const pageCount = Math.max(1, Math.ceil(data.totalCount / data.pageSize));

  return (
    <>
      <div className="admin-page-heading">
        <div><h1>QUẢN LÝ NGƯỜI DÙNG</h1><p>Quản lý tài khoản và trạng thái truy cập</p></div>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <section className="admin-orders-panel" aria-labelledby="admin-users-title">
        <div className="admin-table-toolbar">
          <h2 id="admin-users-title">DANH SÁCH NGƯỜI DÙNG</h2>
          <div className="admin-table-filters">
            <label className="admin-search">
              <span className="sr-only">Tìm theo email</span><span aria-hidden="true">⌕</span>
              <input type="search" placeholder="Tìm theo email…" value={keyword} onChange={(event) => updateFilter('q', event.target.value)} />
            </label>
          </div>
        </div>
        <div className="admin-table-scroll" role="region" aria-label="Bảng người dùng" tabIndex={0}>
          <table className="admin-orders-table">
            <caption className="sr-only">Danh sách người dùng</caption>
            <thead><tr><th scope="col">ID</th><th scope="col">HỌ TÊN</th><th scope="col">EMAIL</th><th scope="col">SỐ ĐIỆN THOẠI</th><th scope="col">TRẠNG THÁI</th><th scope="col">NGÀY TẠO</th><th scope="col">THAO TÁC</th></tr></thead>
            <tbody>
              {data.items.map((user) => (
                <tr key={user.id}>
                  <th scope="row">#{user.id}</th>
                  <td>{user.fullName}</td><td>{user.email}</td><td>{user.phone || '—'}</td>
                  <td><span className={user.isLocked ? 'admin-status admin-status-cancelled' : 'admin-status admin-status-completed'}>{user.isLocked ? 'Đã khóa' : 'Đang hoạt động'}</span></td>
                  <td><time dateTime={user.createdAt}>{formatDate(user.createdAt)}</time></td>
                  <td>{user.role?.toLowerCase() === 'admin' ? '—' : <button className="admin-text-button" type="button" disabled={busyId === user.id} onClick={() => toggleLock(user)}>{user.isLocked ? 'Mở khóa' : 'Khóa tài khoản'}</button>}</td>
                </tr>
              ))}
              {!loading && data.items.length === 0 && <tr><td className="admin-empty-state" colSpan={7}><p>Không tìm thấy người dùng phù hợp.</p><button className="admin-text-button" type="button" onClick={() => setParams({}, { replace: true })}>Xóa bộ lọc</button></td></tr>}
            </tbody>
          </table>
        </div>
        <div className="admin-table-footer">
          <p role="status">{loading ? 'Đang tải…' : `Hiển thị ${data.items.length} trên ${data.totalCount} người dùng`}</p>
          <nav className="admin-pagination" aria-label="Phân trang người dùng"><span>Trang {page} / {pageCount}</span><button type="button" disabled={page <= 1} onClick={() => updateFilter('trang', String(page - 1))}>‹</button><button type="button" aria-current="page">{page}</button><button type="button" disabled={page >= pageCount} onClick={() => updateFilter('trang', String(page + 1))}>›</button></nav>
        </div>
      </section>
    </>
  );
}
