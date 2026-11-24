import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthField from '../components/auth/AuthField.jsx';
import { paths } from '../config/storefront.js';
import { AuthApiError, loginAccount, registerAccount } from '../services/authApi.js';

const initialValues = { fullName: '', email: '', phone: '', password: '', confirmPassword: '' };

function validate(values, isRegister) {
  const errors = {};
  if (!values.email) errors.email = ['Vui lòng nhập địa chỉ email.'];
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = ['Địa chỉ email không đúng định dạng.'];
  else if (isRegister && values.email.length > 150) errors.email = ['Email không được vượt quá 150 ký tự.'];

  if (!values.password) errors.password = ['Vui lòng nhập mật khẩu.'];
  if (isRegister) {
    if (values.fullName.length < 2 || values.fullName.length > 100) {
      errors.fullName = ['Họ và tên phải từ 2 đến 100 ký tự.'];
    }
    if (values.password && (values.password.length < 6 || values.password.length > 100)) {
      errors.password = ['Mật khẩu phải từ 6 đến 100 ký tự.'];
    }
    if (!values.confirmPassword) errors.confirmPassword = ['Vui lòng xác nhận lại mật khẩu.'];
    else if (values.password !== values.confirmPassword) errors.confirmPassword = ['Mật khẩu xác nhận không khớp.'];
    if (values.phone && !/^0[35789]\d{8}$/.test(values.phone)) {
      errors.phone = ['Số điện thoại Việt Nam không hợp lệ (gồm 10 chữ số).'];
    }
  }
  return errors;
}

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const title = isRegister ? 'Tạo tài khoản' : 'Đăng nhập';
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState(() => ({ ...initialValues, email: location.state?.email || '' }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [pending, setPending] = useState(false);
  const feedbackRef = useRef(null);
  const focusInvalidRef = useRef(false);
  const requestRef = useRef(null);

  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    document.title = `${title} | TECHSTORE`;
    return () => { document.title = 'TechStore — Laptop, điện thoại và phụ kiện'; };
  }, [title]);
  useEffect(() => {
    if (feedback) feedbackRef.current?.focus();
  }, [feedback]);

  useEffect(() => {
    if (pending || !focusInvalidRef.current) return;
    focusInvalidRef.current = false;
    const firstInvalid = Object.keys(initialValues).find((name) => fieldErrors[name]?.length);
    if (firstInvalid) document.getElementById('auth-' + firstInvalid)?.focus();
  }, [fieldErrors, pending]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: [] }));
    setFeedback(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (requestRef.current) return;

    const cleaned = {
      ...values,
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim() || null,
    };
    const errors = validate(cleaned, isRegister);
    focusInvalidRef.current = true;
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      setFeedback(null);
      return;
    }

    const controller = new AbortController();
    requestRef.current = controller;
    setPending(true);
    setFeedback(null);
    try {
      if (isRegister) {
        await registerAccount(cleaned, controller.signal);
        if (!controller.signal.aborted) {
          navigate(paths.login, { replace: true, state: { registered: true, email: cleaned.email } });
        }
      } else {
        const result = await loginAccount({ email: cleaned.email, password: cleaned.password }, controller.signal);
        if (!controller.signal.aborted) {
          // Chỉ nhận trang nội bộ; cho phép quay lại sản phẩm sau khi đăng nhập.
          const returnTo = location.state?.returnTo;
          const productReturn = typeof returnTo === 'string' && /^\/san-pham\/[^/?#]+$/.test(returnTo);
          const allowedReturn = productReturn || returnTo === paths.cart || returnTo === paths.checkout;
          navigate(result.redirectUrl === paths.admin ? paths.admin : allowedReturn ? returnTo : paths.home, {
            replace: true,
            state: productReturn && result.redirectUrl !== paths.admin ? { product: location.state?.returnProduct } : null,
          });
        }
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        const errors = error instanceof AuthApiError ? { ...error.fieldErrors } : {};
        // Một số API chỉ trả message cho lỗi tài khoản, không kèm tên trường.
        if (error instanceof AuthApiError && !Object.values(errors).some((messages) => messages.length)) {
          if (isRegister && /email.*(?:đã|trùng|tồn tại|sử dụng)/i.test(error.message)) errors.email = [error.message];
          else if (!isRegister && /email hoặc mật khẩu.*(?:không đúng|sai)/i.test(error.message)) errors.password = [error.message];
          else if (!isRegister && /tài khoản.*(?:khóa|không tồn tại)/i.test(error.message)) errors.email = [error.message];
        }
        focusInvalidRef.current = true;
        setFieldErrors(errors);
        const hasFieldErrors = Object.values(errors).some((messages) => messages.length > 0);
        const generalErrors = error instanceof AuthApiError ? error.generalErrors : [];
        setFeedback(hasFieldErrors
          ? (generalErrors.length ? { message: generalErrors[0], details: generalErrors.slice(1) } : null)
          : { message: error instanceof AuthApiError ? error.message : 'Có lỗi xảy ra. Vui lòng thử lại.', details: generalErrors });
      }
    } finally {
      if (!controller.signal.aborted) setPending(false);
      requestRef.current = null;
    }
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    onChange: updateField,
    errors: fieldErrors[name],
  });

  return (
    <div className={(`store-container auth-page auth-page-${mode}` || '') + " component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:pt-[24px] component:pb-[48px] component:[&:where(.auth-page-heading)]:text-center component:[&:where(.auth-page-heading)_h1]:text-[length:26px] component:[&:where(.auth-page-heading)_h1]:[line-height:36px] component:[&:where(.auth-page-heading)_h1]:[font-weight:700] component:[&:where(.auth-page-heading)_h1]:[--tw-tracking:-.5px] component:[&:where(.auth-page-heading)_h1]:tracking-[-.5px] component:[&:where(.auth-page-heading)_>_p]:mt-[8px] component:[&:where(.auth-page-heading)_>_p]:[line-height:23px] component:[&:where(.auth-page-heading)_>_p]:text-[color:var(--color-muted)] component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)] component:max-767:min-h-0 component:max-767:pt-[20px] component:max-767:pb-[32px] component:max-767:[&:where(.auth-page-heading)_h1]:text-[length:24px] component:max-767:[&:where(.auth-page-heading)_h1]:[line-height:34px]"}>
      <nav className={`
breadcrumb
  component:flex component:flex-wrap component:text-[length:12px] component:text-[color:var(--color-muted)] component:[line-height:22px] component:[gap:12px]
  component:[&_a:hover]:text-[color:var(--color-brand)] component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[line-height:22px]
  component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&_a]:text-[color:var(--cart-brand)]
  override:[.cart-view_&_a:hover]:text-[color:var(--cart-brand-hover)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:text-[color:var(--co-muted)]
`} aria-label="Đường dẫn">
        <Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{isRegister ? 'Đăng ký' : title}</span>
      </nav>
      <div className="auth-layout component:w-full component:max-w-[480px] component:[margin:32px_auto_0_auto] component:max-767:mt-[24px]">
        <section className={`
auth-card
  component:min-w-0 component:[padding:32px] component:[border-radius:12px] component:[border:1px_solid_var(--color-line)] component:[background:white]
  component:max-767:[padding:24px] component:max-479:[padding:24px_20px_24px_20px]
`} aria-labelledby="auth-title">
          <header className={`
auth-page-heading
  component:text-center component:[&_h1]:text-[length:26px] component:[&_h1]:[line-height:36px] component:[&_h1]:[font-weight:700] component:[&_h1]:[--tw-tracking:-.5px]
  component:[&_h1]:tracking-[-.5px] component:[&_>_p]:mt-[8px] component:[&_>_p]:[line-height:23px] component:[&_>_p]:text-[color:var(--color-muted)]
  component:max-767:[&_h1]:text-[length:24px] component:max-767:[&_h1]:[line-height:34px]
`}>
            <h1 id="auth-title">{title}</h1>
            <p>{isRegister ? 'Điền thông tin bên dưới để tạo tài khoản TechStore.' : 'Đăng nhập bằng tài khoản TechStore của bạn.'}</p>
          </header>

          {!isRegister && location.state?.registered && !feedback && (
            <p className={`
auth-notice
  component:mt-[20px] component:text-[length:13px] component:text-[color:#065f46] component:[line-height:22px] component:[overflow-wrap:anywhere]
  component:[padding:14px_16px_14px_16px] component:[border-radius:7px] component:[border:1px_solid_#a7f3d0] component:[background:#ecfdf5]
`} role="status">Đăng ký thành công! Bạn có thể đăng nhập bằng tài khoản vừa tạo.</p>
          )}
          {!isRegister && location.state?.adminLogin && !feedback && (
            <p className={`
auth-notice
  component:mt-[20px] component:text-[length:13px] component:text-[color:#065f46] component:[line-height:22px] component:[overflow-wrap:anywhere]
  component:[padding:14px_16px_14px_16px] component:[border-radius:7px] component:[border:1px_solid_#a7f3d0] component:[background:#ecfdf5]
`} role="status">
              {location.state.sessionExpired
                ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.'
                : 'Vui lòng đăng nhập bằng tài khoản quản trị để tiếp tục.'}
            </p>
          )}
          <form onSubmit={handleSubmit} noValidate aria-busy={pending}>
            <fieldset className="auth-fields component:mt-[28px] component:grid component:min-w-0 component:grid-cols-[minmax(0,_1fr)] component:[gap:18px] component:[&:disabled]:[cursor:wait]" disabled={pending}>
              <legend className="sr-only">Thông tin {isRegister ? 'đăng ký' : 'đăng nhập'}</legend>
              {isRegister && <AuthField {...fieldProps('fullName')} label="Họ và tên" placeholder="Nguyễn Văn A" autoComplete="name" required minLength={2} maxLength={100} />}
              <AuthField {...fieldProps('email')} label="Email" placeholder="example@gmail.com" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={isRegister ? 150 : undefined} />
              {isRegister && <AuthField {...fieldProps('phone')} label="Số điện thoại (không bắt buộc)" placeholder="0901234567" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} />}
              <AuthField {...fieldProps('password')} label="Mật khẩu" placeholder={isRegister ? 'Nhập mật khẩu' : 'Nhập mật khẩu của bạn'} type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 6 : undefined} maxLength={isRegister ? 100 : undefined} hint={isRegister ? 'Từ 6 đến 100 ký tự.' : undefined} />
              {isRegister && <AuthField {...fieldProps('confirmPassword')} label="Nhập lại mật khẩu" placeholder="Nhập lại mật khẩu" type="password" autoComplete="new-password" required maxLength={100} />}
              <button className={`
primary-button auth-submit
  component:inline-flex component:min-h-[44px] component:items-center component:justify-center component:text-[length:14px] component:text-[color:white]
  component:[line-height:22px] component:[font-weight:600] component:[transition:background_.15s] component:mt-[6px] component:w-full component:[padding:11px_24px_11px_24px]
  component:[border-radius:7px] component:[border:1px_solid_transparent] component:[gap:12px] component:[background:var(--color-brand)]
  component:[&:hover]:[background:#1d4ed8] component:[&:disabled]:[cursor:wait] component:[&:disabled]:opacity-[.65] component:[.hero-copy_&]:mt-[28px]
  component:[.hero-copy_&]:min-h-[42px] component:[.hero-copy_&]:text-[length:12px] component:[.hero-copy_&]:[padding:9px_14px_9px_14px]
  component:[.catalog-filters_&]:mt-[4px] component:[.catalog-filters_&]:min-h-[40px] component:[.catalog-filters_&]:text-[length:13px]
  component:[.catalog-filters_&]:[padding:8px_12px_8px_12px] component:[.catalog-empty_&]:mt-[24px] component:[.auth-fields:disabled_&]:opacity-[.7]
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
`} type="submit">
                {pending ? (isRegister ? 'Đang đăng ký…' : 'Đang đăng nhập…') : (isRegister ? 'Tạo tài khoản' : title)}
              </button>
            </fieldset>
            {feedback && (
              <div className={`
auth-feedback
  component:mt-[20px] component:text-[length:13px] component:text-[color:#991b1b] component:[line-height:22px] component:[overflow-wrap:anywhere]
  component:[padding:14px_16px_14px_16px] component:[border-radius:7px] component:[border:1px_solid_#fecaca] component:[background:#fef2f2] component:[&_ul]:mt-[6px]
  component:[&_ul]:pl-[18px] component:[&_ul]:[list-style:disc] component:[&_a]:underline-offset-[3px] component:[&_a]:[text-decoration-line:underline]
  component:[&_a]:[text-decoration-style:solid] component:[&_a]:[text-decoration-color:currentColor] component:[&_a]:[text-decoration-thickness:auto]
`} ref={feedbackRef} tabIndex={-1} role="alert">
                <p>{feedback.message}</p>
                {feedback.details.length > 0 && <ul>{feedback.details.map((message, i) => <li key={i}>{message}</li>)}</ul>}
              </div>
            )}
          </form>

          <p className={`
auth-switch
  component:mt-[24px] component:pt-[20px] component:text-[length:13px] component:text-[color:var(--color-muted)] component:[border-top-width:1px]
  component:[border-top-style:solid] component:[border-top-color:var(--color-line)] component:text-center component:[line-height:23px] component:[&_a]:inline-flex
  component:[&_a]:min-h-[44px] component:[&_a]:items-center component:[&_a]:[font-weight:600] component:[&_a]:text-[color:var(--color-brand)]
  component:[&_a:hover]:text-[color:var(--color-brand)] component:[&_a:hover]:underline-offset-[3px] component:[&_a:hover]:[text-decoration-line:underline]
  component:[&_a:hover]:[text-decoration-style:solid] component:[&_a:hover]:[text-decoration-color:currentColor] component:[&_a:hover]:[text-decoration-thickness:auto]
`}>
            {isRegister ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
            <Link to={isRegister ? paths.login : paths.register}>{isRegister ? 'Đăng nhập' : 'Đăng ký ngay'}</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
