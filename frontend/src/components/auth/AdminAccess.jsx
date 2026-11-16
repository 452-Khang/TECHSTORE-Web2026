import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, Outlet } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import { AdminApiError, getAdminDashboard } from '../../services/adminApi.js';
import { clearAuthSession, useAuthSession } from '../../services/authSession.js';

// AI-assisted [AI-07]: Chỉ hiển thị trang quản trị sau khi server xác nhận quyền.
export default function AdminAccess() {
  const session = useAuthSession();
  const token = session?.token;
  const [access, setAccess] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const errorRef = useRef(null);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    getAdminDashboard(token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setAccess({ token, attempt, data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setAccess({ token, attempt, error });
        if (error instanceof AdminApiError && error.status === 401) clearAuthSession(token);
      });
    return () => controller.abort();
  }, [token, attempt]);

  const currentAccess = access?.token === token && access?.attempt === attempt ? access : null;
  useEffect(() => {
    if (currentAccess?.error) errorRef.current?.focus();
  }, [currentAccess]);

  if (!session) {
    return <Navigate to={paths.login} replace state={{ adminLogin: true, sessionExpired: access?.error?.status === 401 }} />;
  }
  if (!currentAccess) {
    return (
      <main className="admin-access-page">
        <div className="admin-access-card" role="status">
          <p className="hero-eyebrow">TECHSTORE / ADMIN</p>
          <h1>Đang kiểm tra quyền truy cập…</h1>
          <p>Vui lòng chờ trong giây lát.</p>
        </div>
      </main>
    );
  }
  if (currentAccess.error) {
    const forbidden = currentAccess.error.status === 403;
    return (
      <main className="admin-access-page">
        <div className="admin-access-card" role="alert" tabIndex={-1} ref={errorRef}>
          <p className="hero-eyebrow">TECHSTORE / ADMIN</p>
          <h1>{forbidden ? 'Không có quyền truy cập' : 'Chưa thể mở trang quản trị'}</h1>
          <p>{currentAccess.error.message}</p>
          <div className="admin-access-actions">
            {!forbidden && <button className="primary-button" type="button" onClick={() => setAttempt((value) => value + 1)}>Thử lại</button>}
            <Link className="logout-button" to={paths.home}>Về cửa hàng</Link>
          </div>
        </div>
      </main>
    );
  }
  return <Outlet context={{ adminName: currentAccess.data.adminName }} />;
}
