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
  const requestRef = useRef(null);

  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    document.title = `${title} | TECHSTORE`;
    return () => { document.title = 'TECHSTORE — Công nghệ cho mọi nhu cầu'; };
  }, [title]);
  useEffect(() => {
    if (feedback) feedbackRef.current?.focus();
  }, [feedback]);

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
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      setFeedback({ message: 'Vui lòng kiểm tra các thông tin bên dưới.', details: [] });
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
          // Chỉ nhận hai đích nội bộ theo hợp đồng API của TV2.
          navigate(result.redirectUrl === paths.admin ? paths.admin : paths.home, { replace: true });
        }
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setFieldErrors(error instanceof AuthApiError ? error.fieldErrors : {});
        setFeedback({
          message: error instanceof AuthApiError ? error.message : 'Có lỗi xảy ra. Vui lòng thử lại.',
          details: error instanceof AuthApiError ? error.generalErrors : [],
        });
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
    <div className="store-container auth-page">
      <nav className="breadcrumb" aria-label="Đường dẫn">
        <Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{isRegister ? 'Đăng ký' : title}</span>
      </nav>

      <section className="auth-card" aria-labelledby="auth-title">
        <p className="hero-eyebrow">TÀI KHOẢN TECHSTORE</p>
        <h1 id="auth-title">{title}</h1>
        <p className="auth-description">
          {isRegister ? 'Đăng ký để bắt đầu mua sắm cùng TECHSTORE.' : 'Chào mừng bạn trở lại với TECHSTORE.'}
        </p>

        {!isRegister && location.state?.registered && !feedback && (
          <p className="auth-notice" role="status">Đăng ký thành công! Bạn có thể đăng nhập bằng tài khoản vừa tạo.</p>
        )}
        {!isRegister && location.state?.adminLogin && !feedback && (
          <p className="auth-notice" role="status">
            {location.state.sessionExpired
              ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.'
              : 'Vui lòng đăng nhập bằng tài khoản quản trị để tiếp tục.'}
          </p>
        )}
        {feedback && (
          <div className="auth-feedback" ref={feedbackRef} tabIndex={-1} role="alert">
            <p>{feedback.message}</p>
            {feedback.details.length > 0 && <ul>{feedback.details.map((message, i) => <li key={i}>{message}</li>)}</ul>}
            {Object.entries(fieldErrors).some(([, messages]) => messages.length > 0) && (
              <ul>
                {Object.entries(fieldErrors).filter(([, messages]) => messages.length > 0).map(([name, messages]) => (
                  <li key={name}><a href={`#auth-${name}`} onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(`auth-${name}`)?.focus();
                  }}>{messages[0]}</a></li>
                ))}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate aria-busy={pending}>
          <fieldset className="auth-fields" disabled={pending}>
            <legend className="sr-only">Thông tin {isRegister ? 'đăng ký' : 'đăng nhập'}</legend>
            {isRegister && <AuthField {...fieldProps('fullName')} label="Họ và tên" autoComplete="name" required minLength={2} maxLength={100} />}
            <AuthField {...fieldProps('email')} label="Email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={isRegister ? 150 : undefined} />
            {isRegister && <AuthField {...fieldProps('phone')} label="Số điện thoại (không bắt buộc)" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} />}
            <AuthField {...fieldProps('password')} label="Mật khẩu" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 6 : undefined} maxLength={isRegister ? 100 : undefined} hint={isRegister ? 'Từ 6 đến 100 ký tự.' : undefined} />
            {isRegister && <AuthField {...fieldProps('confirmPassword')} label="Xác nhận mật khẩu" type="password" autoComplete="new-password" required maxLength={100} />}
            <button className="primary-button auth-submit" type="submit">
              {pending ? (isRegister ? 'Đang đăng ký…' : 'Đang đăng nhập…') : (isRegister ? 'Đăng ký' : title)}
            </button>
          </fieldset>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Bạn đã có tài khoản? ' : 'Bạn chưa có tài khoản? '}
          <Link to={isRegister ? paths.login : paths.register}>{isRegister ? 'Đăng nhập' : 'Đăng ký ngay'}</Link>
        </p>
      </section>
    </div>
  );
}
