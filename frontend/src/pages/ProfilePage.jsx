import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { changePassword, getProfile, updateProfile } from '../services/authApi.js';
import { useAuthSession } from '../services/authSession.js';
import { paths } from '../config/storefront.js';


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
    <main className={`
store-container profile-page
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:max-1199:w-[calc(100%_-_64px)]
  component:max-767:w-[calc(100%_-_32px)] override:[padding:28px_0_56px_0] override:[&_h1]:mb-[20px]
`}>
      <nav className={`
breadcrumb
  component:flex component:flex-wrap component:text-[length:12px] component:text-[color:var(--color-muted)] component:[line-height:22px] component:[gap:12px]
  component:[&_a:hover]:text-[color:var(--color-brand)] component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[line-height:22px]
  component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&_a]:text-[color:var(--cart-brand)]
  override:[.cart-view_&_a:hover]:text-[color:var(--cart-brand-hover)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:text-[color:var(--co-muted)]
`} aria-label="Đường dẫn"><span>Trang chủ</span><span aria-hidden="true">/</span><span aria-current="page">Hồ sơ cá nhân</span></nav>
      <h1>Hồ sơ cá nhân</h1>
      {loading ? <p>Đang tải thông tin…</p> : (
        <div className="profile-layout override:grid override:grid-cols-[minmax(0,_1fr)_minmax(0,_1fr)] override:[gap:24px] override:max-760:grid-cols-[1fr]">
          <form className={`
profile-card
  override:flex override:flex-col override:[padding:24px] override:[border-radius:12px] override:[border:1px_solid_#e5e7eb] override:[gap:14px] override:[background:#fff]
  override:[&_h2]:[margin:0_0_4px_0] override:[&_label]:grid override:[&_label]:[font-weight:700] override:[&_label]:[gap:7px] override:[&_input]:box-border
  override:[&_input]:w-full override:[&_input]:[font-family:inherit] override:[&_input]:text-[length:inherit] override:[&_input]:[font-weight:inherit]
  override:[&_input]:[font-style:inherit] override:[&_input]:[font-stretch:inherit] override:[&_input]:[font-variant:inherit] override:[&_input]:[line-height:inherit]
  override:[&_input]:[padding:11px_12px_11px_12px] override:[&_input]:[border-radius:8px] override:[&_input]:[border:1px_solid_#d1d5db] override:[&_textarea]:box-border
  override:[&_textarea]:w-full override:[&_textarea]:[font-family:inherit] override:[&_textarea]:text-[length:inherit] override:[&_textarea]:[font-weight:inherit]
  override:[&_textarea]:[font-style:inherit] override:[&_textarea]:[font-stretch:inherit] override:[&_textarea]:[font-variant:inherit]
  override:[&_textarea]:[line-height:inherit] override:[&_textarea]:[padding:11px_12px_11px_12px] override:[&_textarea]:[border-radius:8px]
  override:[&_textarea]:[border:1px_solid_#d1d5db] override:[&_input:disabled]:text-[color:#6b7280] override:[&_input:disabled]:[background:#f3f4f6]
`} onSubmit={handleProfile} noValidate>
            <h2>Thông tin cá nhân</h2>
            <label>Họ và tên<input value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} maxLength={100} /></label>
            {errors.fullName && <p className="profile-error override:text-[length:13px] override:text-[color:#b91c1c] override:[margin:-8px_0_0_0]">{errors.fullName}</p>}
            <label>Email<input value={session.user.email || ''} disabled /></label>
            <label>Số điện thoại<input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} inputMode="tel" maxLength={20} placeholder="0901234567" /></label>
            {errors.phone && <p className="profile-error override:text-[length:13px] override:text-[color:#b91c1c] override:[margin:-8px_0_0_0]">{errors.phone}</p>}
            <label>Địa chỉ<textarea value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} maxLength={255} rows={3} placeholder="Số nhà, đường, phường/xã, tỉnh/thành" /></label>
            {errors.address && <p className="profile-error override:text-[length:13px] override:text-[color:#b91c1c] override:[margin:-8px_0_0_0]">{errors.address}</p>}
            {feedback && <p className="profile-feedback override:text-[color:#166534] override:[margin:0px]" role="status">{feedback}</p>}
            <button className={`
primary-button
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
  override:[.admin-shell_&:hover]:[background:#1d4ed8] override:[.admin-access-page_&:hover]:[background:#1d4ed8]
  override:[.category-form-actions_&]:[padding:10px_18px_10px_18px] override:[.product-actions_&]:[padding:10px_16px_10px_16px]
  override:[.product-actions_&]:[border-radius:7px] override:[.admin-users-search_&]:min-h-[40px] override:[.admin-users-search_&]:text-[length:13px]
  override:[.admin-users-search_&]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&]:min-h-[44px] override:[.profile-card_&]:self-start
`} type="submit" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu thay đổi'}</button>
          </form>

          <form className={`
profile-card
  override:flex override:flex-col override:[padding:24px] override:[border-radius:12px] override:[border:1px_solid_#e5e7eb] override:[gap:14px] override:[background:#fff]
  override:[&_h2]:[margin:0_0_4px_0] override:[&_label]:grid override:[&_label]:[font-weight:700] override:[&_label]:[gap:7px] override:[&_input]:box-border
  override:[&_input]:w-full override:[&_input]:[font-family:inherit] override:[&_input]:text-[length:inherit] override:[&_input]:[font-weight:inherit]
  override:[&_input]:[font-style:inherit] override:[&_input]:[font-stretch:inherit] override:[&_input]:[font-variant:inherit] override:[&_input]:[line-height:inherit]
  override:[&_input]:[padding:11px_12px_11px_12px] override:[&_input]:[border-radius:8px] override:[&_input]:[border:1px_solid_#d1d5db] override:[&_textarea]:box-border
  override:[&_textarea]:w-full override:[&_textarea]:[font-family:inherit] override:[&_textarea]:text-[length:inherit] override:[&_textarea]:[font-weight:inherit]
  override:[&_textarea]:[font-style:inherit] override:[&_textarea]:[font-stretch:inherit] override:[&_textarea]:[font-variant:inherit]
  override:[&_textarea]:[line-height:inherit] override:[&_textarea]:[padding:11px_12px_11px_12px] override:[&_textarea]:[border-radius:8px]
  override:[&_textarea]:[border:1px_solid_#d1d5db] override:[&_input:disabled]:text-[color:#6b7280] override:[&_input:disabled]:[background:#f3f4f6]
`} onSubmit={handlePassword} noValidate>
            <h2>Đổi mật khẩu</h2>
            <label>Mật khẩu cũ<input type="password" value={password.currentPassword} onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })} autoComplete="current-password" /></label>
            {passwordErrors.currentPassword && <p className="profile-error override:text-[length:13px] override:text-[color:#b91c1c] override:[margin:-8px_0_0_0]">{passwordErrors.currentPassword}</p>}
            <label>Mật khẩu mới<input type="password" value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })} autoComplete="new-password" minLength={8} maxLength={100} /></label>
            {passwordErrors.newPassword && <p className="profile-error override:text-[length:13px] override:text-[color:#b91c1c] override:[margin:-8px_0_0_0]">{passwordErrors.newPassword}</p>}
            <label>Nhập lại mật khẩu mới<input type="password" value={password.confirmPassword} onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })} autoComplete="new-password" maxLength={100} /></label>
            {passwordErrors.confirmPassword && <p className="profile-error override:text-[length:13px] override:text-[color:#b91c1c] override:[margin:-8px_0_0_0]">{passwordErrors.confirmPassword}</p>}
            {passwordFeedback && <p className="profile-feedback override:text-[color:#166534] override:[margin:0px]" role="status">{passwordFeedback}</p>}
            <button className={`
primary-button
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
  override:[.admin-shell_&:hover]:[background:#1d4ed8] override:[.admin-access-page_&:hover]:[background:#1d4ed8]
  override:[.category-form-actions_&]:[padding:10px_18px_10px_18px] override:[.product-actions_&]:[padding:10px_16px_10px_16px]
  override:[.product-actions_&]:[border-radius:7px] override:[.admin-users-search_&]:min-h-[40px] override:[.admin-users-search_&]:text-[length:13px]
  override:[.admin-users-search_&]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&]:min-h-[44px] override:[.profile-card_&]:self-start
`} type="submit" disabled={passwordBusy}>{passwordBusy ? 'Đang đổi…' : 'Đổi mật khẩu'}</button>
          </form>
        </div>
      )}
    </main>
  );
}
