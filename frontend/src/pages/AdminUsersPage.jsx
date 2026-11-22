import { useEffect, useRef, useState } from 'react';
import { clearAuthSession, useAuthSession } from '../services/authSession.js';
import { listAdminUsers, setAdminUserStatus } from '../services/adminUsersApi.js';
import StoreIcon from '../components/StoreIcon.jsx';
import './admin.css';
import './adminUsers.css';

const pageSize = 10;
const emptyList = { items: [], totalCount: 0, totalPages: 1 };
const formatDate = (value) => new Date(value).toLocaleDateString('vi-VN');

export default function AdminUsersPage() {
  const session = useAuthSession();
  const token = session?.token;
  const [search, setSearch] = useState('');
  const [email, setEmail] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(emptyList);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState(null);
  const [listError, setListError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [reload, setReload] = useState(0);
  const mutationRef = useRef(null);

  useEffect(() => {
    document.title = 'Quản lý người dùng | TECHSTORE Admin';
    return () => {
      document.title = 'TECHSTORE';
      mutationRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setLoading(true);
    setListError('');
    listAdminUsers(token, { email, page, pageSize }, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult(data);
      })
      .catch((cause) => {
        if (controller.signal.aborted) return;
        if (cause?.status === 401) clearAuthSession(token);
        setResult(emptyList);
        setListError(cause?.message || 'Không thể tải danh sách người dùng.');
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, email, page, reload]);

  function handleSearch(event) {
    event.preventDefault();
    if (mutationRef.current) return;
    setEmail(search.trim());
    setPage(1);
    setActionError('');
    setNotice('');
    setReload((value) => value + 1);
  }

  async function toggleStatus(user) {
    if (!token || mutationRef.current || loading) return;
    const controller = new AbortController();
    mutationRef.current = controller;
    setPendingId(user.id);
    setActionError('');
    setNotice('');
    try {
      const updated = await setAdminUserStatus(token, user.id, !user.isActive, controller.signal);
      if (controller.signal.aborted) return;
      setResult((current) => ({ ...current, items: current.items.map((item) => item.id === updated.id ? updated : item) }));
      setNotice(`Đã ${updated.isActive ? 'mở khóa' : 'khóa'} tài khoản ${updated.email}.`);
      setReload((value) => value + 1);
    } catch (cause) {
      if (controller.signal.aborted) return;
      if (cause?.status === 401) clearAuthSession(token);
      setActionError(cause?.message || 'Không thể cập nhật trạng thái tài khoản.');
    } finally {
      if (!controller.signal.aborted) setPendingId(null);
      mutationRef.current = null;
    }
  }

  const busy = pendingId !== null;
  const firstItem = result.totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, result.totalCount);

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <h1>QUẢN LÝ NGƯỜI DÙNG</h1>
          <p>Tìm theo email, khóa và mở khóa tài khoản.</p>
        </div>
        <button type="button" className="admin-users-refresh" disabled={loading || busy}
          onClick={() => setReload((value) => value + 1)}>Tải lại</button>
      </div>
      <p className="admin-users-hint">Tài khoản bị khóa không thể đăng nhập hoặc tiếp tục sử dụng phiên đăng nhập hiện tại.</p>
      {actionError && <p className="admin-users-alert admin-users-error" role="alert">{actionError}</p>}
      {notice && <p className="admin-users-alert admin-users-success" role="status">{notice}</p>}

      <section className="admin-orders-panel admin-users-panel" aria-labelledby="admin-users-title" aria-busy={loading}>
        <div className="admin-table-toolbar">
          <h2 id="admin-users-title">DANH SÁCH NGƯỜI DÙNG</h2>
          <form className="admin-users-search" role="search" onSubmit={handleSearch}>
            <label className="admin-search" htmlFor="admin-user-email">
              <StoreIcon name="search" size={16} />
              <span className="sr-only">Tìm theo email</span>
              <input id="admin-user-email" type="search" maxLength={150} value={search} disabled={busy}
                onChange={(event) => setSearch(event.target.value)} placeholder="Nhập email cần tìm…" />
            </label>
            <button type="submit" className="primary-button" disabled={busy}>Tìm kiếm</button>
          </form>
        </div>
        {listError && (
          <div className="admin-users-alert admin-users-error" role="alert">
            <p>{listError}</p>
            <button type="button" className="admin-text-button" onClick={() => setReload((value) => value + 1)}>Thử lại</button>
          </div>
        )}
        <div className="admin-table-scroll">
          <table className="admin-orders-table admin-users-table">
            <thead>
              <tr>
                <th scope="col">ID</th><th scope="col">Họ tên</th><th scope="col">Email</th>
                <th scope="col">Số điện thoại</th><th scope="col">Vai trò</th>
                <th scope="col">Ngày tạo</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="admin-empty-state">Đang tải danh sách người dùng…</td></tr>
              ) : result.items.length === 0 ? (
                <tr><td colSpan={8} className="admin-empty-state">
                  {listError ? 'Chưa tải được danh sách người dùng.' : email ? 'Không tìm thấy người dùng có email phù hợp.' : 'Chưa có người dùng.'}
                </td></tr>
              ) : result.items.map((user) => {
                const isSelf = user.id === session?.user.id;
                return (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <th scope="row">{user.fullName}{isSelf && <small className="admin-user-self">Tài khoản của bạn</small>}</th>
                    <td>{user.email}</td><td>{user.phone || '—'}</td>
                    <td>{user.role.toLowerCase() === 'admin' ? 'Quản trị viên' : 'Khách hàng'}</td>
                    <td className="admin-order-date">{formatDate(user.createdAt)}</td>
                    <td><span className={`admin-status ${user.isActive ? 'admin-status-completed' : 'admin-status-cancelled'}`}>
                      {user.isActive ? 'Đang hoạt động' : 'Đã khóa'}
                    </span></td>
                    <td>
                      <button type="button" className={`admin-user-action ${user.isActive ? 'admin-user-lock' : 'admin-user-unlock'}`}
                        disabled={busy || isSelf} aria-label={`${user.isActive ? 'Khóa' : 'Mở khóa'} tài khoản ${user.email}`}
                        title={isSelf ? 'Bạn không thể tự khóa tài khoản đang đăng nhập.' : undefined}
                        onClick={() => toggleStatus(user)}>
                        {pendingId === user.id ? 'Đang lưu…' : user.isActive ? 'Khóa' : 'Mở khóa'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!loading && !listError && (
          <div className="admin-table-footer">
            <p role="status">Hiển thị {firstItem}–{lastItem} / {result.totalCount} người dùng</p>
            <nav className="admin-pagination" aria-label="Phân trang người dùng">
              <span>Trang {page} / {result.totalPages}</span>
              <button type="button" aria-label="Trang trước" disabled={page <= 1 || busy}
                onClick={() => setPage((value) => value - 1)}>‹</button>
              <button type="button" aria-label="Trang sau" disabled={page >= result.totalPages || busy}
                onClick={() => setPage((value) => value + 1)}>›</button>
            </nav>
          </div>
        )}
      </section>
    </>
  );
}
