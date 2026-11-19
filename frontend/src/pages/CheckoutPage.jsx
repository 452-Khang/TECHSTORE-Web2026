import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { paths } from '../config/storefront.js';
import { useAuthSession } from '../services/authSession.js';
import { useServerCart } from '../services/useServerCart.js';
import { cartItemIssue, money } from '../services/cartPresentation.js';
import { placeOrder, validateShipping } from '../services/checkoutApi.js';
import CartProductImage from '../components/cart/CartProductImage.jsx';
import StoreIcon from '../components/StoreIcon.jsx';
import CheckoutPaymentMethods, { CheckoutIcon } from '../components/checkout/CheckoutPaymentMethods.jsx';
import './cart.css';
import './checkout.css';
import './checkout-page.css';

function CheckoutContent({ session }) {
  const navigate = useNavigate();
  const server = useServerCart(session.token);
  const [shipping, setShipping] = useState({ receiverName: session.user.fullName ?? '', receiverPhone: session.user.phone ?? '', shippingAddress: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [pending, setPending] = useState(false);
  const [order, setOrder] = useState(null);
  const lock = useRef(false);
  const request = useRef(null);
  const alertRef = useRef(null);
  const formRef = useRef(null);
  const unavailable = server.cart.items.some(item => cartItemIssue(item));
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (!failure) return;
    const firstField = Object.keys(failure.fieldErrors ?? {})[0];
    if (firstField) formRef.current?.elements.namedItem(firstField)?.focus();
    else alertRef.current?.focus();
  }, [failure]);

  function validateField(name) {
    const values = { receiverName: shipping.receiverName.trim(), receiverPhone: shipping.receiverPhone.replace(/[\s().-]/g, ''), shippingAddress: shipping.shippingAddress.trim() };
    const errors = validateShipping(values);
    setFieldErrors(current => ({ ...current, [name]: errors[name] ?? '' }));
  }

  async function submit(event) {
    event.preventDefault();
    if (lock.current || pending || order || failure || server.status !== 'ready' || unavailable || !server.cart.items.length) return;
    const values = { receiverName: shipping.receiverName.trim(), receiverPhone: shipping.receiverPhone.replace(/[\s().-]/g, ''), shippingAddress: shipping.shippingAddress.trim() };
    const errors = validateShipping(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length) { formRef.current.elements[Object.keys(errors)[0]].focus(); return; }
    lock.current = true;
    setPending(true);
    const controller = new AbortController();
    request.current = controller;
    try {
      const result = await placeOrder(session.token, values, server.cart.totalAmount, controller.signal);
      if (!controller.signal.aborted) setOrder(result);
    } catch (error) {
      if (!controller.signal.aborted) { setFieldErrors(error.fieldErrors ?? {}); setFailure(error); }
    } finally { if (!controller.signal.aborted) setPending(false); lock.current = false; }
  }

  if (order) return <section className="checkout-success" aria-labelledby="order-success-title"><span className="checkout-success-mark" aria-hidden="true"><StoreIcon name="check" size={28} /></span><h1 id="order-success-title">Đặt hàng thành công</h1>
    <p>Cảm ơn bạn! Đơn hàng <strong>#{order.id}</strong> đang chờ xác nhận.</p><p>Thanh toán <strong>{money(order.totalAmount)}</strong> khi nhận hàng.</p>
    <div className="checkout-success-address"><strong>{order.receiverName}</strong><p>{order.receiverPhone}</p><p>{order.shippingAddress}</p></div>
    <div className="checkout-success-actions"><Link className="primary-button" to={`/don-hang-cua-toi/${order.id}`}>Xem chi tiết đơn hàng</Link><Link className="cart-continue" to={paths.products}>Tiếp tục mua sắm</Link></div>
  </section>;
  if (server.status === 'loading') return <section className="co-loading" role="status" aria-busy="true"><p className="co-sr-only">Đang kiểm tra giỏ hàng…</p><div className="co-loading-layout" aria-hidden="true"><div className="co-skeleton co-skeleton-fields" /><div className="co-skeleton co-skeleton-summary" /></div></section>;
  if (server.status === 'error') return <section className="cart-empty"><div><h2>Chưa tải được đơn hàng</h2><p role="alert">{server.error}</p></div><button className="primary-button" onClick={server.reload}>Thử lại</button></section>;
  if (!server.cart.items.length) return <section className="cart-empty"><div><h2>Giỏ hàng đang trống</h2><p>Nếu bạn vừa gửi yêu cầu đặt hàng, hãy kiểm tra Đơn hàng của tôi.</p><Link className="view-all" to="/don-hang-cua-toi">Đơn hàng của tôi <StoreIcon name="arrow" size={16} /></Link></div><Link className="primary-button" to={paths.products}>Chọn sản phẩm</Link></section>;

  return <>
    <header className="cart-heading"><div className="co-heading-title">
      <button type="button" className="co-back" aria-label="Quay lại" title="Quay lại" onClick={() => {
        if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
        else navigate(paths.cart);
      }}><StoreIcon name="arrow" size={20} /></button>
      <h1 id="checkout-title">Thông tin đặt hàng</h1>
    </div><p>Kiểm tra sản phẩm và thông tin nhận hàng trước khi xác nhận.</p></header>
    {unavailable && <p className="cart-error" role="alert">Một số sản phẩm không còn đủ số lượng hoặc đã ngừng bán. <Link className="underline" to={paths.cart}>Quay lại giỏ hàng để điều chỉnh.</Link></p>}
    <form ref={formRef} className="checkout-layout" onSubmit={submit} noValidate aria-busy={pending}>
      <div className="co-form-column">
      <fieldset disabled={pending} className="checkout-fields co-card"><legend className="co-sr-only">Thông tin nhận hàng</legend>
        <h2 className="co-card-title"><span className="co-step" aria-hidden="true">1</span>Thông tin nhận hàng</h2>
        {[['receiverName', 'Họ và tên người nhận', 'text', 'name', 100], ['receiverPhone', 'Số điện thoại', 'tel', 'tel', 20], ['shippingAddress', 'Địa chỉ nhận hàng', 'textarea', 'street-address', 255]].map(([name, label, type, autoComplete, maxLength]) => {
          const props = { id: `checkout-${name}`, name, value: shipping[name], autoComplete, maxLength, required: true, 'aria-required': true,
            'aria-invalid': Boolean(fieldErrors[name]), 'aria-describedby': fieldErrors[name] ? `checkout-${name}-error` : undefined,
            onChange: event => { setShipping(current => ({ ...current, [name]: event.target.value })); setFieldErrors(current => ({ ...current, [name]: '' })); },
            onBlur: () => validateField(name) };
          return <div className="checkout-field" key={name}><label htmlFor={props.id}>{label} <span aria-hidden="true">*</span></label>{type === 'textarea' ? <textarea {...props} rows={3} placeholder="Số nhà, tên đường, phường/xã, tỉnh/thành phố" /> : <input {...props} type={type} inputMode={type === 'tel' ? 'tel' : undefined} placeholder={name === 'receiverPhone' ? '0901234567' : 'Nhập họ và tên'} />}
            {fieldErrors[name] && <p id={`checkout-${name}-error`} className="checkout-field-error" role="alert"><CheckoutIcon name="error" size={16} /><span>{fieldErrors[name]}</span></p>}</div>;
        })}
      </fieldset>
      <CheckoutPaymentMethods pending={pending} />
      </div>
      <aside className="cart-summary checkout-summary" aria-labelledby="checkout-summary-title"><div className="co-summary-heading"><h2 id="checkout-summary-title">Đơn hàng của bạn</h2><Link className="view-all" to={paths.cart}>Chỉnh sửa <StoreIcon name="arrow" size={16} /></Link></div>
        <ul className={`checkout-items${server.cart.items.length > 3 ? ' co-items-scroll' : ''}`} aria-label="Sản phẩm trong đơn hàng">{server.cart.items.map(item => <li key={item.productId}><CartProductImage key={item.imageUrl} src={item.imageUrl} name={item.productTitle} /><div className="co-item-info"><strong title={item.productTitle}>{item.productTitle}</strong><p>Số lượng: {item.quantity}</p></div><span className="checkout-item-total">{money(item.unitPrice * item.quantity)}</span></li>)}</ul>
        <div className="cart-summary-row cart-subtotal"><span>Tạm tính</span><strong>{money(server.cart.totalAmount)}</strong></div>
        <div className="cart-summary-row cart-shipping"><span>Phí vận chuyển</span><strong>Miễn phí</strong></div>
        <div className="co-total-region" aria-live="polite"><div className="cart-summary-row cart-total"><span>Tổng thanh toán</span><strong>{money(server.cart.totalAmount)}</strong></div><p className="co-selected-payment">Thanh toán khi nhận hàng (COD)</p></div>
        {failure && <div className="cart-error" role="alert" ref={alertRef} tabIndex={-1}><p>{failure.message}</p><div className="checkout-error-actions"><Link to="/don-hang-cua-toi">Kiểm tra đơn hàng của tôi</Link><button type="button" onClick={() => { setFailure(null); server.reload(); }}>Tải lại giỏ hàng</button></div></div>}
        <button className="primary-button cart-checkout" type="submit" aria-busy={pending} disabled={pending || unavailable || Boolean(failure)}>{pending ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}</button>
        <p className="cart-summary-note">Toàn bộ sản phẩm trong giỏ sẽ được đặt. Đơn hàng chỉ được tạo sau khi bạn xác nhận.</p>
      </aside>
    </form>
  </>;
}

export default function CheckoutPage() {
  const session = useAuthSession();
  useEffect(() => { document.title = 'Đặt hàng | TECHSTORE'; return () => { document.title = 'TECHSTORE'; }; }, []);
  return <div className="store-container cart-page co-page"><nav className="breadcrumb" aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><Link to={paths.cart}>Giỏ hàng</Link><span aria-hidden="true">/</span><span aria-current="page">Đặt hàng</span></nav>
    {session ? <CheckoutContent key={session.token} session={session} /> : <section className="cart-empty"><div><h1>Đăng nhập để đặt hàng</h1><p>Vui lòng đăng nhập để xác nhận giỏ hàng và thông tin giao hàng.</p></div><Link className="primary-button" to={paths.login} state={{ returnTo: paths.checkout }}>Đăng nhập</Link></section>}
  </div>;
}
