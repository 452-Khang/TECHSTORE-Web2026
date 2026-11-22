import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { changePassword, getProfile, updateProfile } from '../services/authApi.js';
import { useAuthSession } from '../services/authSession.js';
import { paths } from '../config/storefront.js';
import './profile.css';

export default function ProfilePage() {
  const session = useAuthSession();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ fullName: '', phone: '', address: '' });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [feedback, setFeedback] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const requestRef = useRef(null);

  useEffect(() => {
    if (!session) {
      navigate(paths.login, { replace: true, state: { returnTo: '/ho-so' } });
      return;
    }
    const controller = new AbortController();
    getProfile(session.token, controller.signal)
      .then((data) => setProfile({ fullName: data.fullName || '', phone: data.phone || '', address: data.address || '' }))
      .catch((error) => setFeedback(error.message))
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [session?.token, navigate]);

  useEffect(() => () => requestRef.current?.abort(), []);

  async function handleProfile(event) {
    event.preventDefault();
    if (!session || busy) return;
    const nextErrors = {};
    if (profile.fullName.trim().length < 2 || profile.fullName.trim().length > 100) nextErrors.fullName = 'Họ và tên phải từ 2 đến 100 ký tự.';
    if (profile.phone && !/^0[35789]\d{8}$/.test(profile.phone)) nextErrors.phone = 'Số điện thoại Việt Nam không hợp lệ (gồm 10 chữ số).';
    if (profile.address.length > 255) nextErrors.address = 'Địa chỉ không được vượt quá 255 ký tự.';
    setErrors(nextErrors);
    setFeedback('');
    if (Object.keys(nextErrors).length) return;

    const controller = new AbortController();
    requestRef.current = controller;
    setBusy(true);
    try {
      const result = await updateProfile(session.token, { fullName: profile.fullName.trim(), phone: profile.phone.trim() || null, address: profile.address.trim() || null }, controller.signal);
      setFeedback(result.message);
    } catch (error) {
      setErrors(error.fieldErrors ? Object.fromEntries(Object.entries(error.fieldErrors).map(([key, value]) => [key, value[0]])) : {});
      setFeedback(error.message);
    } finally {
      setBusy(false);
      requestRef.current = null;
    }
  }

  async function handlePassword(event) {
    event.preventDefault();
    if (!session || passwordBusy) return;
    const nextErrors = {};
    if (!password.currentPassword) nextErrors.currentPassword = 'Vui lòng nhập mật khẩu hiện tại.';
    if (password.newPassword.length < 8) nextErrors.newPassword = 'Mật khẩu mới phải có ít nhất 8 ký tự.';
    else if (password.newPassword.length > 100) nextErrors.newPassword = 'Mật khẩu mới không được vượt quá 100 ký tự.';
    if (!password.confirmPassword) nextErrors.confirmPassword = 'Vui lòng nhập lại mật khẩu mới.';
    else if (password.newPassword !== password.confirmPassword) nextErrors.confirmPassword = 'Mật khẩu nhập lại không khớp.';
    setPasswordErrors(nextErrors);
    setPasswordFeedback('');
    if (Object.keys(nextErrors).length) return;

    const controller = new AbortController();
    requestRef.current = controller;
    setPasswordBusy(true);
    try {
      const result = await changePassword(session.token, password, controller.signal);
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordFeedback(result.message);
    } catch (error) {
      setPasswordErrors(error.fieldErrors ? Object.fromEntries(Object.entries(error.fieldErrors).map(([key, value]) => [key, value[0]])) : {});
      setPasswordFeedback(error.message);
    } finally {
      setPasswordBusy(false);
      requestRef.current = null;
    }
  }

  if (!session) return null;

  return (
    <main className="store-container profile-page">
      <nav className="breadcrumb" aria-label="Đường dẫn"><span>Trang chủ</span><span aria-hidden="true">/</span><span aria-current="page">Hồ sơ cá nhân</span></nav>
      <h1>Hồ sơ cá nhân</h1>
      {loading ? <p>Đang tải thông tin…</p> : (
        <div className="profile-layout">
          <form className="profile-card" onSubmit={handleProfile} noValidate>
            <h2>Thông tin cá nhân</h2>
            <label>Họ và tên<input value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} maxLength={100} /></label>
            {errors.fullName && <p className="profile-error">{errors.fullName}</p>}
            <label>Email<input value={session.user.email || ''} disabled /></label>
            <label>Số điện thoại<input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} inputMode="tel" maxLength={20} placeholder="0901234567" /></label>
            {errors.phone && <p className="profile-error">{errors.phone}</p>}
            <label>Địa chỉ<textarea value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} maxLength={255} rows={3} placeholder="Số nhà, đường, phường/xã, tỉnh/thành" /></label>
            {errors.address && <p className="profile-error">{errors.address}</p>}
            {feedback && <p className="profile-feedback" role="status">{feedback}</p>}
            <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu thay đổi'}</button>
          </form>

          <form className="profile-card" onSubmit={handlePassword} noValidate>
            <h2>Đổi mật khẩu</h2>
            <label>Mật khẩu cũ<input type="password" value={password.currentPassword} onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })} autoComplete="current-password" /></label>
            {passwordErrors.currentPassword && <p className="profile-error">{passwordErrors.currentPassword}</p>}
            <label>Mật khẩu mới<input type="password" value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })} autoComplete="new-password" minLength={8} maxLength={100} /></label>
            {passwordErrors.newPassword && <p className="profile-error">{passwordErrors.newPassword}</p>}
            <label>Nhập lại mật khẩu mới<input type="password" value={password.confirmPassword} onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })} autoComplete="new-password" maxLength={100} /></label>
            {passwordErrors.confirmPassword && <p className="profile-error">{passwordErrors.confirmPassword}</p>}
            {passwordFeedback && <p className="profile-feedback" role="status">{passwordFeedback}</p>}
            <button className="primary-button" type="submit" disabled={passwordBusy}>{passwordBusy ? 'Đang đổi…' : 'Đổi mật khẩu'}</button>
          </form>
        </div>
      )}
    </main>
  );
}
