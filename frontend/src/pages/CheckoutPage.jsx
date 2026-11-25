import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { paths } from '../config/storefront.js';
import { useAuthSession } from '../services/authSession.js';
import { getProfile } from '../services/authApi.js';
import { useServerCart } from '../services/useServerCart.js';
import { cartItemIssue, money } from '../services/cartPresentation.js';
import { checkCoupon, createPaymentUrl, getPaymentMethods, paymentGatewayLabel, paymentMethodLabel, placeOrder, validateShipping } from '../services/checkoutApi.js';
import CartProductImage from '../components/cart/CartProductImage.jsx';
import StoreIcon from '../components/StoreIcon.jsx';
import CheckoutPaymentMethods, { CheckoutIcon } from '../components/checkout/CheckoutPaymentMethods.jsx';




function CheckoutContent({ session }) {
  const navigate = useNavigate();
  const server = useServerCart(session.token);
  const [shipping, setShipping] = useState({ receiverName: session.user.fullName ?? '', receiverPhone: session.user.phone ?? '', shippingAddress: session.user.address ?? '' });
  const editedShipping = useRef(new Set());
  const [profileError, setProfileError] = useState(false);
  const [profileAttempt, setProfileAttempt] = useState(0);
  const [fieldErrors, setFieldErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [pending, setPending] = useState(false);
  const [order, setOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [paymentOptions, setPaymentOptions] = useState(null);
  const [paymentError, setPaymentError] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponError, setCouponError] = useState('');
  const lock = useRef(false);
  const request = useRef(null);
  const couponRequest = useRef(null);
  const alertRef = useRef(null);
  const formRef = useRef(null);
  const unavailable = server.cart.items.some(item => cartItemIssue(item));
  const subtotal = server.cart.totalAmount;
  const appliedCoupon = coupon?.subtotal === subtotal ? coupon : null;
  const total = appliedCoupon?.totalAmount ?? subtotal;
  const unavailableReasons = {};
  if (!paymentOptions?.vnpay) unavailableReasons.VNPAY = 'VNPAY hiện chưa khả dụng.';
  else if (total < paymentOptions.minimumVnpayAmount) unavailableReasons.VNPAY = `Đơn hàng cần tối thiểu ${money(paymentOptions.minimumVnpayAmount)} để dùng VNPAY.`;
  if (!paymentOptions?.momo) unavailableReasons.MOMO = 'MoMo Sandbox hiện chưa khả dụng.';
  else if (total < paymentOptions.minimumMomoAmount || total > paymentOptions.maximumMomoAmount)
    unavailableReasons.MOMO = `MoMo hỗ trợ đơn từ ${money(paymentOptions.minimumMomoAmount)} đến ${money(paymentOptions.maximumMomoAmount)}.`;
  const selectedGateway = paymentGatewayLabel[paymentMethod];

  useEffect(() => {
    const controller = new AbortController();
    getPaymentMethods(controller.signal).then(setPaymentOptions).catch(() => {});
    return () => {
      controller.abort();
      request.current?.abort();
      couponRequest.current?.abort();
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setProfileError(false);
    getProfile(session.token, controller.signal).then(profile => {
      if (controller.signal.aborted) return;
      if (!profile || typeof profile.fullName !== 'string') throw new Error('Invalid profile');
      const saved = { receiverName: profile.fullName, receiverPhone: profile.phone ?? '', shippingAddress: profile.address ?? '' };
      setShipping(current => Object.fromEntries(Object.entries(saved).map(([name, value]) =>
        [name, editedShipping.current.has(name) ? current[name] : value])));
    }).catch(() => {
      if (!controller.signal.aborted) setProfileError(true);
    });
    return () => controller.abort();
  }, [session.token, profileAttempt]);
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

  function clearCoupon(code = '') {
    setCouponCode(code);
    setCoupon(null);
    setCouponError('');
  }

  async function applyCoupon() {
    if (couponRequest.current || lock.current) return;
    const code = couponCode.trim();
    if (!code) { setCouponError('Vui lòng nhập mã giảm giá.'); return; }
    const controller = new AbortController();
    couponRequest.current = controller;
    setCouponBusy(true);
    setCouponError('');
    try {
      const result = await checkCoupon(code, subtotal, controller.signal);
      if (!controller.signal.aborted) {
        setCoupon({ ...result, subtotal });
        setCouponCode(result.code);
      }
    } catch (error) {
      if (!controller.signal.aborted) setCouponError(error.message);
    } finally {
      couponRequest.current = null;
      if (!controller.signal.aborted) setCouponBusy(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (lock.current || pending || couponRequest.current || order || failure || server.status !== 'ready' || unavailable || !server.cart.items.length
      || unavailableReasons[paymentMethod]) return;
    const values = { receiverName: shipping.receiverName.trim(), receiverPhone: shipping.receiverPhone.replace(/[\s().-]/g, ''), shippingAddress: shipping.shippingAddress.trim() };
    const errors = validateShipping(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length) { formRef.current.elements[Object.keys(errors)[0]].focus(); return; }
    if (couponCode.trim() && !appliedCoupon) {
      setCouponError('Hãy áp dụng hoặc xóa mã giảm giá trước khi đặt hàng.');
      formRef.current.elements.namedItem('couponCode').focus();
      return;
    }
    lock.current = true;
    setPending(true);
    const controller = new AbortController();
    request.current = controller;
    try {
      const result = await placeOrder(session.token, values, subtotal, controller.signal, { paymentMethod, coupon: appliedCoupon });
      if (controller.signal.aborted) return;
      setOrder(result);
      if (selectedGateway) {
        try {
          const url = await createPaymentUrl(session.token, result.id, controller.signal, paymentMethod);
          if (!controller.signal.aborted) window.location.assign(url);
        } catch (error) {
          if (!controller.signal.aborted) setPaymentError(error.message);
        }
      }
    } catch (error) {
      if (!controller.signal.aborted) { setFieldErrors(error.fieldErrors ?? {}); setFailure(error); }
    } finally { if (!controller.signal.aborted) setPending(false); lock.current = false; }
  }

  if (order) return <section className={`
checkout-success
  override:max-w-[760px] override:text-center override:[padding:40px_24px_40px_24px] override:[margin:40px_auto_12px_auto] override:[border-radius:16px]
  override:[border:1px_solid_#d1fae5] override:[background:#f7fefb] override:[&_h1]:text-[length:26px] override:[&_h1]:[font-weight:700] override:[&_p]:mt-[12px]
  override:[&_p]:[line-height:1.7] override:[&_p]:[overflow-wrap:anywhere] override:max-767:[padding:28px_18px_28px_18px] override:[.co-page_&]:max-w-[720px]
  override:[.co-page_&]:text-center override:[.co-page_&]:[padding:32px_24px_32px_24px] override:[.co-page_&]:[margin:32px_auto_0_auto]
  override:[.co-page_&]:[border-radius:12px] override:[.co-page_&]:[border:1px_solid_var(--co-border)] override:[.co-page_&]:[background:var(--co-card)]
  override:[.co-page_&_h1]:text-[length:26px] override:[.co-page_&_h1]:text-[color:var(--co-ink)] override:[.co-page_&_h1]:[line-height:36px]
  override:[.co-page_&_p]:text-[color:var(--co-muted)] override:max-767:[.co-page_&]:[padding:24px_16px_24px_16px]
`} aria-labelledby="order-success-title"><span className={`
checkout-success-mark
  override:grid override:h-[60px] override:w-[60px] override:place-items-center override:text-[length:30px] override:text-[color:#15803d] override:[margin:0_auto_18px_auto]
  override:[border-radius:50%] override:[background:#dcfce7] override:[.co-page_&]:h-[56px] override:[.co-page_&]:w-[56px] override:[.co-page_&]:text-[color:var(--co-ink)]
  override:[.co-page_&]:[background:var(--co-surface)]
`} aria-hidden="true"><StoreIcon name="check" size={28} /></span><h1 id="order-success-title">Đặt hàng thành công</h1>
    <p>Cảm ơn bạn! Đơn hàng <strong>#{order.id}</strong> đang chờ xác nhận.</p>
    {order.paymentMethod === 'COD'
      ? <p>Thanh toán <strong>{money(order.totalAmount)}</strong> khi nhận hàng.</p>
      : <p role="status">{pending ? `Đang mở cổng thanh toán ${paymentGatewayLabel[order.paymentMethod]}…` : `Đơn hàng đang chờ thanh toán ${money(order.totalAmount)} qua ${paymentGatewayLabel[order.paymentMethod]}.`}</p>}
    {paymentError && <p role="alert">{paymentError} Bạn có thể tiếp tục thanh toán trong chi tiết đơn hàng.</p>}
    <div className={`
checkout-success-address
  override:[padding:20px] override:[margin:24px_auto_24px_auto] override:[border-radius:10px] override:[background:white] override:[&_p]:mt-[6px]
  override:[.co-page_&]:text-[color:var(--co-ink)] override:[.co-page_&]:[padding:24px] override:[.co-page_&]:[border:1px_solid_var(--co-border)]
  override:[.co-page_&]:[background:var(--co-surface)]
`}><strong>{order.receiverName}</strong><p>{order.receiverPhone}</p><p>{order.shippingAddress}</p></div>
    <div className="checkout-success-actions override:flex override:flex-wrap override:justify-center override:[gap:12px] override:max-767:[&_>_a]:w-full override:[.co-page_&]:[gap:12px]"><Link className={`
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
`} to={`/don-hang-cua-toi/${order.id}`}>Xem chi tiết đơn hàng</Link><Link className={`
cart-continue
  component:inline-flex component:min-h-[42px] component:items-center component:mt-[48px] component:justify-center component:text-[length:13px] component:[line-height:22px]
  component:[font-weight:500] component:[padding:9px_24px_9px_24px] component:[border-radius:8px] component:[border:1px_solid_#c6c6c6]
  component:[&:hover]:[background:#f7f7f7] component:max-1023:mt-[24px] override:[.checkout-success-actions_&]:mt-0
  override:[.co-page_.checkout-success-actions_&]:min-h-[48px] override:[.co-page_.checkout-success-actions_&]:text-[color:var(--co-brand)]
  override:[.co-page_.checkout-success-actions_&]:[padding:11px_16px_11px_16px] override:[.co-page_.checkout-success-actions_&]:[margin:0px]
  override:[.co-page_.checkout-success-actions_&]:[border-radius:10px] override:[.co-page_.checkout-success-actions_&]:[border:1px_solid_var(--co-border)]
  override:[.co-page_.checkout-success-actions_&]:[background:var(--co-card)]
`} to={paths.products}>Tiếp tục mua sắm</Link></div>
  </section>;
  if (server.status === 'loading') return <section className="co-loading override:[.co-page_&]:min-h-[60vh] override:[.co-page_&]:pt-[24px]" role="status" aria-busy="true"><p className={`
co-sr-only
  override:[.co-page_&]:absolute override:[.co-page_&]:h-[1px] override:[.co-page_&]:w-[1px] override:[.co-page_&]:[overflow:hidden] override:[.co-page_&]:whitespace-nowrap
  override:[.co-page_&]:[clip-path:inset(50%)] override:[.co-page_&]:[clip:rect(0,_0,_0,_0)] override:[.co-page_&]:[padding:0]
`}>Đang kiểm tra giỏ hàng…</p><div className={`
co-loading-layout
  override:[.co-page_&]:grid override:[.co-page_&]:grid-cols-[minmax(0,_1fr)] override:[.co-page_&]:[gap:24px]
`} aria-hidden="true"><div className={`
co-skeleton co-skeleton-fields
  override:[.co-page_&]:[animation-name:co-pulse] override:[.co-page_&]:[animation-duration:1.6s] override:[.co-page_&]:[animation-timing-function:ease-in-out]
  override:[.co-page_&]:[animation-delay:0s] override:[.co-page_&]:[animation-iteration-count:infinite] override:[.co-page_&]:[animation-direction:normal]
  override:[.co-page_&]:[animation-fill-mode:none] override:[.co-page_&]:[animation-play-state:running] override:[.co-page_&]:h-[480px]
  override:[.co-page_&]:[border-radius:12px] override:[.co-page_&]:[border:1px_solid_var(--co-border)] override:[.co-page_&]:[background:var(--co-surface)]
`} /><div className={`
co-skeleton co-skeleton-summary
  override:[.co-page_&]:[animation-name:co-pulse] override:[.co-page_&]:[animation-duration:1.6s] override:[.co-page_&]:[animation-timing-function:ease-in-out]
  override:[.co-page_&]:[animation-delay:0s] override:[.co-page_&]:[animation-iteration-count:infinite] override:[.co-page_&]:[animation-direction:normal]
  override:[.co-page_&]:[animation-fill-mode:none] override:[.co-page_&]:[animation-play-state:running] override:[.co-page_&]:h-[400px]
  override:[.co-page_&]:[border-radius:12px] override:[.co-page_&]:[border:1px_solid_var(--co-border)] override:[.co-page_&]:[background:var(--co-surface)]
`} /></div></section>;
  if (server.status === 'error') return <section className={`
cart-empty
  component:mt-[24px] component:flex component:min-h-[190px] component:items-center component:[padding:28px] component:[border-radius:12px]
  component:[border:1px_solid_var(--color-line)] component:[gap:28px] component:[background:#f7f7f7] component:[&_>_div]:min-w-0 component:[&_>_div]:flex-[1]
  component:[&_h2]:text-[length:22px] component:[&_h2]:[line-height:32px] component:[&_h2]:[font-weight:700] component:[&_p]:mt-[10px] component:[&_p]:text-[length:13px]
  component:[&_p]:text-[color:var(--color-muted)] component:[&_p]:[line-height:22px] component:max-1023:flex-wrap component:max-767:flex-col component:max-767:text-center
  component:max-767:[padding:28px_20px_28px_20px] component:max-767:[gap:20px] component:max-767:[&_h2]:text-[length:20px] component:max-767:[&_h2]:[line-height:28px]
  override:[.cart-view_&]:flex override:[.cart-view_&]:min-h-[50vh] override:[.cart-view_&]:w-[min(100%,_480px)] override:[.cart-view_&]:flex-col
  override:[.cart-view_&]:items-center override:[.cart-view_&]:justify-center override:[.cart-view_&]:text-center override:[.cart-view_&]:[padding:32px_16px_32px_16px]
  override:[.cart-view_&]:[margin:24px_auto_0_auto] override:[.cart-view_&]:[border-radius:0] override:[.cart-view_&]:[border:0_none_currentColor]
  override:[.cart-view_&]:[gap:24px] override:[.cart-view_&]:[background:var(--cart-card)] override:[.cart-view_&_>_div]:flex-[0_1_auto]
  override:[.cart-view_&_h2]:text-[length:24px] override:[.cart-view_&_h2]:text-[color:var(--cart-ink)] override:[.cart-view_&_h2]:[line-height:32px]
  override:[.cart-view_&_h2]:[font-weight:700] override:[.cart-view_&_h2]:[--tw-tracking:-.4px] override:[.cart-view_&_h2]:tracking-[-.4px]
  override:[.cart-view_&_p]:mt-[12px] override:[.cart-view_&_p]:text-[length:14px] override:[.cart-view_&_p]:text-[color:var(--cart-muted)]
  override:[.cart-view_&_p]:[line-height:24px] override:max-767:[.cart-view_&_h2]:text-[length:22px] override:max-767:[.cart-view_&_h2]:[line-height:30px]
  override:[.co-page_&]:flex override:[.co-page_&]:min-h-[50vh] override:[.co-page_&]:flex-col override:[.co-page_&]:justify-center override:[.co-page_&]:items-center
  override:[.co-page_&]:text-center override:[.co-page_&]:[padding:32px_24px_32px_24px] override:[.co-page_&]:[border:0_none_currentColor] override:[.co-page_&]:[gap:24px]
  override:[.co-page_&]:[background:var(--co-card)] override:[.co-page_&_>_div]:max-w-[52ch] override:[.co-page_&_>_div]:flex-[0_1_auto]
  override:[.co-page_&_h1]:text-[length:24px] override:[.co-page_&_h1]:[line-height:32px] override:[.co-page_&_h1]:[font-weight:650]
  override:[.co-page_&_h2]:text-[length:24px] override:[.co-page_&_h2]:[line-height:32px] override:[.co-page_&_h2]:[font-weight:650]
  override:[.co-page_&_p]:text-[length:14px] override:[.co-page_&_p]:text-[color:var(--co-muted)] override:[.co-page_&_p]:[line-height:24px]
`}><div><h2>Chưa tải được đơn hàng</h2><p role="alert">{server.error}</p></div><button className={`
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
`} onClick={server.reload}>Thử lại</button></section>;
  if (!server.cart.items.length) return <section className={`
cart-empty
  component:mt-[24px] component:flex component:min-h-[190px] component:items-center component:[padding:28px] component:[border-radius:12px]
  component:[border:1px_solid_var(--color-line)] component:[gap:28px] component:[background:#f7f7f7] component:[&_>_div]:min-w-0 component:[&_>_div]:flex-[1]
  component:[&_h2]:text-[length:22px] component:[&_h2]:[line-height:32px] component:[&_h2]:[font-weight:700] component:[&_p]:mt-[10px] component:[&_p]:text-[length:13px]
  component:[&_p]:text-[color:var(--color-muted)] component:[&_p]:[line-height:22px] component:max-1023:flex-wrap component:max-767:flex-col component:max-767:text-center
  component:max-767:[padding:28px_20px_28px_20px] component:max-767:[gap:20px] component:max-767:[&_h2]:text-[length:20px] component:max-767:[&_h2]:[line-height:28px]
  override:[.cart-view_&]:flex override:[.cart-view_&]:min-h-[50vh] override:[.cart-view_&]:w-[min(100%,_480px)] override:[.cart-view_&]:flex-col
  override:[.cart-view_&]:items-center override:[.cart-view_&]:justify-center override:[.cart-view_&]:text-center override:[.cart-view_&]:[padding:32px_16px_32px_16px]
  override:[.cart-view_&]:[margin:24px_auto_0_auto] override:[.cart-view_&]:[border-radius:0] override:[.cart-view_&]:[border:0_none_currentColor]
  override:[.cart-view_&]:[gap:24px] override:[.cart-view_&]:[background:var(--cart-card)] override:[.cart-view_&_>_div]:flex-[0_1_auto]
  override:[.cart-view_&_h2]:text-[length:24px] override:[.cart-view_&_h2]:text-[color:var(--cart-ink)] override:[.cart-view_&_h2]:[line-height:32px]
  override:[.cart-view_&_h2]:[font-weight:700] override:[.cart-view_&_h2]:[--tw-tracking:-.4px] override:[.cart-view_&_h2]:tracking-[-.4px]
  override:[.cart-view_&_p]:mt-[12px] override:[.cart-view_&_p]:text-[length:14px] override:[.cart-view_&_p]:text-[color:var(--cart-muted)]
  override:[.cart-view_&_p]:[line-height:24px] override:max-767:[.cart-view_&_h2]:text-[length:22px] override:max-767:[.cart-view_&_h2]:[line-height:30px]
  override:[.co-page_&]:flex override:[.co-page_&]:min-h-[50vh] override:[.co-page_&]:flex-col override:[.co-page_&]:justify-center override:[.co-page_&]:items-center
  override:[.co-page_&]:text-center override:[.co-page_&]:[padding:32px_24px_32px_24px] override:[.co-page_&]:[border:0_none_currentColor] override:[.co-page_&]:[gap:24px]
  override:[.co-page_&]:[background:var(--co-card)] override:[.co-page_&_>_div]:max-w-[52ch] override:[.co-page_&_>_div]:flex-[0_1_auto]
  override:[.co-page_&_h1]:text-[length:24px] override:[.co-page_&_h1]:[line-height:32px] override:[.co-page_&_h1]:[font-weight:650]
  override:[.co-page_&_h2]:text-[length:24px] override:[.co-page_&_h2]:[line-height:32px] override:[.co-page_&_h2]:[font-weight:650]
  override:[.co-page_&_p]:text-[length:14px] override:[.co-page_&_p]:text-[color:var(--co-muted)] override:[.co-page_&_p]:[line-height:24px]
`}><div><h2>Giỏ hàng đang trống</h2><p>Nếu bạn vừa gửi yêu cầu đặt hàng, hãy kiểm tra Đơn hàng của tôi.</p><Link className={`
view-all
  component:inline-flex component:min-h-[36px] component:items-center component:text-[length:12px] component:text-[color:var(--color-ink)] component:[font-weight:500]
  component:whitespace-nowrap component:[gap:8px] component:[&:hover]:text-[color:var(--color-brand)] component:[&:hover]:underline-offset-[4px]
  component:[&:hover]:[text-decoration-line:underline] component:[&:hover]:[text-decoration-style:solid] component:[&:hover]:[text-decoration-color:currentColor]
  component:[&:hover]:[text-decoration-thickness:auto] component:max-767:[.section-heading_&]:min-h-[26px] component:max-767:[.section-heading_&]:text-[length:11px]
  component:max-767:[.section-heading_&]:[gap:4px] component:[.home-page-after-hero_&]:text-[color:#565650] component:[.home-page-after-hero_&:hover]:text-[color:#202020]
  override:[.cart-view_.cart-error_&]:text-[color:var(--cart-brand)] override:[.co-page_.co-summary-heading_&]:min-h-[32px]
  override:[.co-page_.co-summary-heading_&]:text-[length:12px] override:[.co-page_.co-summary-heading_&]:text-[color:var(--co-brand)]
  override:[.co-page_.co-summary-heading_&]:[line-height:20px]
`} to="/don-hang-cua-toi">Đơn hàng của tôi <StoreIcon name="arrow" size={16} /></Link></div><Link className={`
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
`} to={paths.products}>Chọn sản phẩm</Link></section>;

  return <>
    <header className={`
cart-heading
  component:mt-[12px] component:[&_h1]:text-[length:26px] component:[&_h1]:[line-height:36px] component:[&_h1]:[font-weight:700] component:[&_h1]:[--tw-tracking:-.5px]
  component:[&_h1]:tracking-[-.5px] component:[&_p]:mt-[8px] component:[&_p]:text-[length:13px] component:[&_p]:text-[color:var(--color-muted)]
  component:[&_p]:[line-height:22px] component:max-767:[&_h1]:text-[length:24px] component:max-767:[&_h1]:[line-height:34px] override:[.cart-view_&]:mt-[16px]
  override:[.cart-view_&_h1]:pl-0 override:[.cart-view_&_h1]:text-[length:28px] override:[.cart-view_&_h1]:text-[color:var(--cart-ink)]
  override:[.cart-view_&_h1]:[line-height:40px] override:[.cart-view_&_h1]:[font-weight:700] override:[.cart-view_&_h1]:[--tw-tracking:-.5px]
  override:[.cart-view_&_h1]:tracking-[-.5px] override:[.cart-view_&_p]:mt-[8px] override:[.cart-view_&_p]:ml-[52px] override:[.cart-view_&_p]:text-[length:13px]
  override:[.cart-view_&_p]:text-[color:var(--cart-muted)] override:[.cart-view_&_p]:[line-height:24px] override:max-767:[.cart-view_&_h1]:text-[length:24px]
  override:max-767:[.cart-view_&_h1]:[line-height:32px] override:[.co-page_&]:mt-[24px] override:[.co-page_&_h1]:pl-0 override:[.co-page_&_h1]:text-[length:28px]
  override:[.co-page_&_h1]:text-[color:var(--co-ink)] override:[.co-page_&_h1]:[line-height:40px] override:[.co-page_&_h1]:[font-weight:700]
  override:[.co-page_&_>_p]:mt-[8px] override:[.co-page_&_>_p]:ml-[52px] override:[.co-page_&_>_p]:text-[length:13px] override:[.co-page_&_>_p]:text-[color:var(--co-muted)]
  override:[.co-page_&_>_p]:[line-height:24px] override:max-767:[.co-page_&_h1]:text-[length:26px] override:max-767:[.co-page_&_h1]:[line-height:36px]
`}><div className="co-heading-title override:[.co-page_&]:flex override:[.co-page_&]:min-w-0 override:[.co-page_&]:items-center override:[.co-page_&]:[gap:12px]">
      <button type="button" className={`
co-back
  override:[.co-page_&]:grid override:[.co-page_&]:h-[40px] override:[.co-page_&]:w-[40px] override:[.co-page_&]:shrink-[0] override:[.co-page_&]:place-items-center
  override:[.co-page_&]:text-[color:#000] override:[.co-page_&]:[transition:color_180ms] override:[.co-page_&]:[padding:0] override:[.co-page_&]:[border-radius:8px]
  override:[.co-page_&]:[border:0_none_currentColor] override:[.co-page_&]:[background:transparent] override:[.co-page_&:hover]:text-[color:var(--co-muted)]
`} aria-label="Quay lại" title="Quay lại" onClick={() => {
        if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
        else navigate(paths.cart);
      }}><StoreIcon name="arrow" size={20} /></button>
      <h1 id="checkout-title">Thông tin đặt hàng</h1>
    </div><p>Kiểm tra sản phẩm và thông tin nhận hàng trước khi xác nhận.</p></header>
    {unavailable && <p className={`
cart-error
  component:mt-[16px] component:[line-height:22px] component:text-[color:#991b1b] component:[padding:12px] component:[border-radius:8px] component:[border:1px_solid_#fecaca]
  component:[background:#fef2f2] override:[.cart-view_&]:mt-[24px] override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap override:[.cart-view_&]:items-center
  override:[.cart-view_&]:gap-y-[8px] override:[.cart-view_&]:gap-x-[16px] override:[.cart-view_&]:[border-top-width:1px]
  override:[.cart-view_&]:[border-top-color:var(--cart-border)] override:[.cart-view_&]:[border-right-width:1px]
  override:[.cart-view_&]:[border-right-color:var(--cart-border)] override:[.cart-view_&]:[border-bottom-width:1px]
  override:[.cart-view_&]:[border-bottom-color:var(--cart-border)] override:[.cart-view_&]:[border-left-width:3px]
  override:[.cart-view_&]:[border-left-color:var(--cart-red)] override:[.cart-view_&]:text-[length:13px] override:[.cart-view_&]:text-[color:#b91c1c]
  override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[padding:16px] override:[.cart-view_&]:[border-radius:8px] override:[.cart-view_&]:[border-style:solid]
  override:[.cart-view_&]:[background:var(--cart-card)] override:[.co-page_&]:mt-[16px] override:[.co-page_&]:[border-top-width:1px]
  override:[.co-page_&]:[border-top-color:var(--co-border)] override:[.co-page_&]:[border-right-width:1px] override:[.co-page_&]:[border-right-color:var(--co-border)]
  override:[.co-page_&]:[border-bottom-width:1px] override:[.co-page_&]:[border-bottom-color:var(--co-border)] override:[.co-page_&]:[border-left-width:3px]
  override:[.co-page_&]:[border-left-color:var(--co-error)] override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:text-[color:var(--co-error)]
  override:[.co-page_&]:[line-height:22px] override:[.co-page_&]:[overflow-wrap:anywhere] override:[.co-page_&]:[padding:16px] override:[.co-page_&]:[border-radius:8px]
  override:[.co-page_&]:[border-style:solid] override:[.co-page_&]:[background:var(--co-card)]
`} role="alert">Một số sản phẩm không còn đủ số lượng hoặc đã ngừng bán. <Link className="underline" to={paths.cart}>Quay lại giỏ hàng để điều chỉnh.</Link></p>}
    <form ref={formRef} className={`
checkout-layout
  override:mt-[28px] override:grid override:grid-cols-[minmax(0,_1fr)_390px] override:[align-items:start] override:[gap:28px] override:max-1023:grid-cols-[minmax(0,_1fr)]
  override:[.co-page_&]:mt-[24px] override:[.co-page_&]:block override:[.co-page_&]:[position:relative]
`} onSubmit={submit} noValidate aria-busy={pending}>
      <div className="co-form-column override:[.co-page_&]:grid
        override:[.co-page_&]:min-w-0 override:[.co-page_&]:[gap:24px] override:[.co-page_&]:max-w-[calc(100%_-_400px)]
        override:max-1023:[.co-page_&]:max-w-full">
      <fieldset disabled={pending} className={`
checkout-fields co-card
  override:min-w-0 override:[padding:24px] override:[border-radius:12px] override:[border:1px_solid_#e5e5e5] override:[&_legend]:pl-[8px] override:[&_legend]:pr-[8px]
  override:[&_legend]:text-[length:18px] override:[&_legend]:[font-weight:650] override:max-767:[padding:18px] override:[.co-page_&]:min-w-0
  override:[.co-page_&]:[padding:24px] override:[.co-page_&]:[margin:0px] override:[.co-page_&]:[border-radius:12px]
  override:[.co-page_&]:[border:1px_solid_var(--co-border)] override:[.co-page_&]:[background:var(--co-card)] override:max-767:[.co-page_&]:[padding:20px_16px_20px_16px]
`}><legend className={`
co-sr-only
  override:[.co-page_&]:absolute override:[.co-page_&]:h-[1px] override:[.co-page_&]:w-[1px] override:[.co-page_&]:[overflow:hidden] override:[.co-page_&]:whitespace-nowrap
  override:[.co-page_&]:[clip-path:inset(50%)] override:[.co-page_&]:[clip:rect(0,_0,_0,_0)] override:[.co-page_&]:[padding:0]
`}>Thông tin nhận hàng</legend>
        <h2 className={`
co-card-title
  override:[.co-page_&]:mb-[24px] override:[.co-page_&]:flex override:[.co-page_&]:items-center override:[.co-page_&]:text-[length:18px]
  override:[.co-page_&]:text-[color:var(--co-ink)] override:[.co-page_&]:[line-height:28px] override:[.co-page_&]:[font-weight:650] override:[.co-page_&]:[gap:12px]
`}><span className={`
co-step
  override:[.co-page_&]:grid override:[.co-page_&]:h-[28px] override:[.co-page_&]:w-[28px] override:[.co-page_&]:shrink-[0] override:[.co-page_&]:place-items-center
  override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:text-[color:var(--co-ink)] override:[.co-page_&]:[line-height:20px] override:[.co-page_&]:[font-weight:600]
  override:[.co-page_&]:[border-radius:50%] override:[.co-page_&]:[background:var(--co-surface)]
`} aria-hidden="true">1</span>Thông tin nhận hàng</h2>
        <p className="co-profile-hint -mt-3 mb-5 text-xs leading-5 text-[color:var(--co-muted)]">Thông tin được điền từ tài khoản. Bạn có thể thay đổi cho đơn hàng này.</p>
        {profileError && <div className="co-profile-warning mb-5 text-xs leading-5 text-[color:var(--co-muted)]" role="status">
          <p>Chưa tải được thông tin tài khoản mới nhất. Bạn vẫn có thể nhập thông tin nhận hàng bên dưới.</p>
          <button type="button" className="min-h-11 font-semibold text-[color:var(--co-brand)] underline" disabled={pending}
            onClick={() => setProfileAttempt(value => value + 1)}>Thử lại</button>
        </div>}
        {[['receiverName', 'Họ và tên người nhận', 'text', 'name', 100], ['receiverPhone', 'Số điện thoại', 'tel', 'tel', 20], ['shippingAddress', 'Địa chỉ nhận hàng', 'textarea', 'street-address', 255]].map(([name, label, type, autoComplete, maxLength]) => {
          const props = { id: `checkout-${name}`, name, value: shipping[name], autoComplete, maxLength, required: true, 'aria-required': true,
            'aria-invalid': Boolean(fieldErrors[name]), 'aria-describedby': fieldErrors[name] ? `checkout-${name}-error` : undefined,
            onChange: event => { editedShipping.current.add(name); setShipping(current => ({ ...current, [name]: event.target.value })); setFieldErrors(current => ({ ...current, [name]: '' })); },
            onBlur: () => validateField(name) };
          return <div className={`
checkout-field
  override:[.checkout-field_+_&]:mt-[20px] override:[&_label]:mb-[8px] override:[&_label]:block override:[&_label]:text-[length:13px] override:[&_label]:[font-weight:600]
  override:[&_label_span]:text-[color:#dc2626] override:[&_input]:min-h-[46px] override:[&_input]:w-full override:[&_input]:[padding:11px_13px_11px_13px]
  override:[&_input]:[border-radius:8px] override:[&_input]:[border:1px_solid_#d4d4d4] override:[&_input]:[background:white] override:[&_textarea]:min-h-[46px]
  override:[&_textarea]:w-full override:[&_textarea]:[resize:vertical] override:[&_textarea]:[padding:11px_13px_11px_13px] override:[&_textarea]:[border-radius:8px]
  override:[&_textarea]:[border:1px_solid_#d4d4d4] override:[&_textarea]:[background:white] override:[&_[aria-invalid=true]]:[border-color:#dc2626]
  override:max-767:[&_input]:text-[length:16px] override:max-767:[&_textarea]:text-[length:16px] override:[.co-page_.checkout-field_+_&]:mt-[24px]
  override:[.co-page_&_label]:mb-[8px] override:[.co-page_&_label]:block override:[.co-page_&_label]:text-[length:14px]
  override:[.co-page_&_label]:text-[color:var(--co-ink)] override:[.co-page_&_label]:[line-height:24px] override:[.co-page_&_label]:[font-weight:600]
  override:[.co-page_&_label_>_span]:text-[length:12px] override:[.co-page_&_label_>_span]:text-[color:var(--co-muted)] override:[.co-page_&_input]:block
  override:[.co-page_&_input]:min-h-[48px] override:[.co-page_&_input]:w-full override:[.co-page_&_input]:min-w-0 override:[.co-page_&_input]:text-[length:14px]
  override:[.co-page_&_input]:text-[color:var(--co-ink)] override:[.co-page_&_input]:[line-height:24px] override:[.co-page_&_input]:[transition:border-color_180ms]
  override:[.co-page_&_input]:[padding:11px_14px_11px_14px] override:[.co-page_&_input]:[border-radius:8px] override:[.co-page_&_input]:[border:1px_solid_var(--co-border)]
  override:[.co-page_&_input]:[background:var(--co-card)] override:[.co-page_&_textarea]:block override:[.co-page_&_textarea]:min-h-[112px]
  override:[.co-page_&_textarea]:w-full override:[.co-page_&_textarea]:min-w-0 override:[.co-page_&_textarea]:text-[length:14px]
  override:[.co-page_&_textarea]:text-[color:var(--co-ink)] override:[.co-page_&_textarea]:[line-height:24px] override:[.co-page_&_textarea]:[transition:border-color_180ms]
  override:[.co-page_&_textarea]:[resize:vertical] override:[.co-page_&_textarea]:[padding:11px_14px_11px_14px] override:[.co-page_&_textarea]:[border-radius:8px]
  override:[.co-page_&_textarea]:[border:1px_solid_var(--co-border)] override:[.co-page_&_textarea]:[background:var(--co-card)]
  override:[.co-page_&_input::placeholder]:text-[color:var(--co-disabled)] override:[.co-page_&_textarea::placeholder]:text-[color:var(--co-disabled)]
  override:[.co-page_&_input:hover:enabled]:[border-color:var(--co-border-hover)] override:[.co-page_&_textarea:hover:enabled]:[border-color:var(--co-border-hover)]
  override:[.co-page_&_input:focus-visible]:[outline:2px_solid_var(--co-brand)] override:[.co-page_&_input:focus-visible]:[outline-offset:3px]
  override:[.co-page_&_input:focus-visible]:[border-color:var(--co-brand)] override:[.co-page_&_textarea:focus-visible]:[outline:2px_solid_var(--co-brand)]
  override:[.co-page_&_textarea:focus-visible]:[outline-offset:3px] override:[.co-page_&_textarea:focus-visible]:[border-color:var(--co-brand)]
  override:[.co-page_&_[aria-invalid=true]]:[border-color:var(--co-error)] override:max-767:[.co-page_&_input]:text-[length:16px]
  override:max-767:[.co-page_&_textarea]:text-[length:16px]
`} key={name}><label htmlFor={props.id}>{label} <span aria-hidden="true">*</span></label>{type === 'textarea' ? <textarea {...props} rows={3} placeholder="Số nhà, tên đường, phường/xã, tỉnh/thành phố" /> : <input {...props} type={type} inputMode={type === 'tel' ? 'tel' : undefined} placeholder={name === 'receiverPhone' ? '0901234567' : 'Nhập họ và tên'} />}
            {fieldErrors[name] && <p id={`checkout-${name}-error`} className={`
checkout-field-error
  override:mt-[7px] override:text-[length:12px] override:text-[color:#b91c1c] override:[.co-page_&]:mt-[8px] override:[.co-page_&]:flex override:[.co-page_&]:items-start
  override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:text-[color:var(--co-error)] override:[.co-page_&]:[line-height:20px] override:[.co-page_&]:[gap:6px]
`} role="alert"><CheckoutIcon name="error" size={16} /><span>{fieldErrors[name]}</span></p>}</div>;
        })}
      </fieldset>
      <CheckoutPaymentMethods pending={pending} selected={paymentMethod} onChange={setPaymentMethod} unavailableReasons={unavailableReasons} />
      </div>
      <aside className={`
cart-summary checkout-summary
  component:min-w-0 component:[padding:22px_23px_16px_23px] component:[border-radius:12px] component:[border:1px_solid_var(--color-line)] component:[background:#f7f7f7]
  component:[&_h2]:text-[length:18px] component:[&_h2]:[line-height:28px] component:[&_h2]:[font-weight:700] component:max-1199:pl-[18px] component:max-1199:pr-[18px]
  component:max-1023:w-full override:[.cart-view_&]:sticky override:[.cart-view_&]:top-[81px] override:[.cart-view_&]:min-w-0 override:[.cart-view_&]:[padding:24px]
  override:[.cart-view_&]:[border-radius:12px] override:[.cart-view_&]:[border:1px_solid_var(--cart-border)] override:[.cart-view_&]:[background:var(--cart-card)]
  override:[.cart-view_&_h2]:text-[length:20px] override:[.cart-view_&_h2]:text-[color:var(--cart-ink)] override:[.cart-view_&_h2]:[line-height:28px]
  override:[.cart-view_&_h2]:[font-weight:700] override:max-1023:[.cart-view_&]:static override:max-767:[.cart-view_&]:[padding:24px]
  override:[.co-page_&]:absolute override:[.co-page_&]:top-[0px] override:[.co-page_&]:right-[0px]
  override:[.co-page_&]:w-[376px] override:[.co-page_&]:min-w-0 override:[.co-page_&]:[padding:24px] override:[.co-page_&]:[border-radius:12px]
  override:[.co-page_&]:[border:1px_solid_var(--co-border)] override:[.co-page_&]:[background:var(--co-card)]
  override:max-1023:[.co-page_&]:static override:max-1023:[.co-page_&]:w-full
  override:max-767:[.co-page_&]:[padding:20px_16px_20px_16px]
`} aria-labelledby="checkout-summary-title"><div className={`
co-summary-heading
  override:[.co-page_&]:flex override:[.co-page_&]:flex-wrap override:[.co-page_&]:items-center override:[.co-page_&]:justify-between override:[.co-page_&]:gap-y-[8px]
  override:[.co-page_&]:gap-x-[12px] override:[.co-page_&_h2]:text-[length:19px] override:[.co-page_&_h2]:text-[color:var(--co-ink)]
  override:[.co-page_&_h2]:[line-height:28px] override:[.co-page_&_h2]:[font-weight:650]
`}><h2 id="checkout-summary-title">Đơn hàng của bạn</h2><Link className={`
view-all
  component:inline-flex component:min-h-[36px] component:items-center component:text-[length:12px] component:text-[color:var(--color-ink)] component:[font-weight:500]
  component:whitespace-nowrap component:[gap:8px] component:[&:hover]:text-[color:var(--color-brand)] component:[&:hover]:underline-offset-[4px]
  component:[&:hover]:[text-decoration-line:underline] component:[&:hover]:[text-decoration-style:solid] component:[&:hover]:[text-decoration-color:currentColor]
  component:[&:hover]:[text-decoration-thickness:auto] component:max-767:[.section-heading_&]:min-h-[26px] component:max-767:[.section-heading_&]:text-[length:11px]
  component:max-767:[.section-heading_&]:[gap:4px] component:[.home-page-after-hero_&]:text-[color:#565650] component:[.home-page-after-hero_&:hover]:text-[color:#202020]
  override:[.cart-view_.cart-error_&]:text-[color:var(--cart-brand)] override:[.co-page_.co-summary-heading_&]:min-h-[32px]
  override:[.co-page_.co-summary-heading_&]:text-[length:12px] override:[.co-page_.co-summary-heading_&]:text-[color:var(--co-brand)]
  override:[.co-page_.co-summary-heading_&]:[line-height:20px]
`} to={paths.cart}>Chỉnh sửa <StoreIcon name="arrow" size={16} /></Link></div>
        <ul className={"checkout-items override:mt-[22px] override:mb-[10px] override:grid override:[gap:16px] override:[&_li]:flex override:[&_li]:items-center override:[&_li]:[gap:12px] override:[&_li_>_div:last-child]:min-w-0 override:[&_strong]:block override:[&_strong]:text-[length:13px] override:[&_strong]:[line-height:1.6] override:[&_strong]:[overflow-wrap:anywhere] override:[&_p]:mt-[4px] override:[&_p]:text-[length:12px] override:[&_p]:text-[color:#737373] override:[.co-page_&]:mt-[24px] override:[.co-page_&]:mb-[24px] override:[.co-page_&]:grid override:[.co-page_&]:[list-style:none] override:[.co-page_&]:[padding:0] override:[.co-page_&]:[gap:16px] override:[.co-page_&_li]:grid override:[.co-page_&_li]:min-w-0 override:[.co-page_&_li]:grid-cols-[64px_minmax(0,_1fr)_auto] override:[.co-page_&_li]:items-center override:[.co-page_&_li]:[gap:12px] override:max-767:[.co-page_&_li]:[gap:8px]"} aria-label="Sản phẩm trong đơn hàng">{server.cart.items.map(item => <li key={item.productId}><CartProductImage key={item.imageUrl} src={item.imageUrl} name={item.productTitle} /><div className={`
co-item-info
  override:[.co-page_&]:min-w-0 override:[.co-page_&_strong]:[display:-webkit-box] override:[.co-page_&_strong]:[overflow:hidden]
  override:[.co-page_&_strong]:text-[length:13px] override:[.co-page_&_strong]:text-[color:var(--co-ink)] override:[.co-page_&_strong]:[line-height:20px]
  override:[.co-page_&_strong]:[font-weight:600] override:[.co-page_&_strong]:[overflow-wrap:anywhere] override:[.co-page_&_strong]:[-webkit-box-orient:vertical]
  override:[.co-page_&_strong]:[-webkit-line-clamp:2] override:[.co-page_&_p]:mt-[6px] override:[.co-page_&_p]:text-[length:12px]
  override:[.co-page_&_p]:text-[color:var(--co-muted)] override:[.co-page_&_p]:[line-height:20px]
`}><strong title={item.productTitle}>{item.productTitle}</strong><p>Số lượng: {item.quantity}</p></div><span className={`
checkout-item-total
  override:[.checkout-items_&]:[font-weight:600] override:[.checkout-items_&]:text-[color:#262626] override:[.co-page_.checkout-items_&]:max-w-[104px]
  override:[.co-page_.checkout-items_&]:[font-family:Arial,_sans-serif] override:[.co-page_.checkout-items_&]:text-[color:var(--co-ink)]
  override:[.co-page_.checkout-items_&]:text-[length:13px] override:[.co-page_.checkout-items_&]:[line-height:22px] override:[.co-page_.checkout-items_&]:[font-weight:600]
  override:[.co-page_.checkout-items_&]:text-right override:[.co-page_.checkout-items_&]:[overflow-wrap:anywhere]
  override:[.co-page_.checkout-items_&]:[font-variant-numeric:tabular-nums] override:max-767:[.co-page_.checkout-items_&]:max-w-[96px]
  override:max-767:[.co-page_.checkout-items_&]:text-[length:12px]
`}>{money(item.unitPrice * item.quantity)}</span></li>)}</ul>
        <div className="co-coupon-block override:mb-5 override:rounded-lg override:border override:border-[var(--co-border)] override:bg-[var(--co-surface)] override:p-3">
          <label htmlFor="checkout-coupon" className="override:block override:mb-2 override:text-sm override:font-semibold">Mã giảm giá</label>
          <div className="override:flex override:items-stretch override:gap-2">
            <input id="checkout-coupon" name="couponCode" value={couponCode} maxLength={40} placeholder="Nhập mã giảm giá"
              autoComplete="off" spellCheck={false} disabled={pending || couponBusy} aria-invalid={Boolean(couponError)}
              aria-describedby={couponError ? 'checkout-coupon-error' : undefined}
              onChange={event => clearCoupon(event.target.value)}
              onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); if (!appliedCoupon) applyCoupon(); } }}
              className="override:min-h-[42px] override:min-w-0 override:flex-1 override:rounded-lg override:border override:border-[var(--co-border)] override:bg-white override:px-3 override:py-2 override:text-sm" />
            <button type="button" disabled={pending || couponBusy} onClick={() => appliedCoupon ? clearCoupon() : applyCoupon()}
              className="override:shrink-0 override:rounded-lg override:border override:border-[var(--co-brand)] override:px-3 override:text-sm override:font-semibold override:text-[color:var(--co-brand)] override:disabled:opacity-60">
              {couponBusy ? 'Đang kiểm tra…' : appliedCoupon ? 'Bỏ mã' : 'Áp dụng'}
            </button>
          </div>
          {couponError && <p id="checkout-coupon-error" role="alert" className="override:mt-2 override:text-xs override:text-[color:var(--co-error)]">{couponError}</p>}
        </div>
        <div className={`
cart-summary-row cart-subtotal
  component:flex component:flex-wrap component:items-baseline component:justify-between component:gap-y-[8px] component:gap-x-[12px] component:text-[length:13px]
  component:[line-height:22px] component:mt-[26px] component:[&_>_span]:text-[color:#626262] override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap
  override:[.cart-view_&]:items-baseline override:[.cart-view_&]:justify-between override:[.cart-view_&]:gap-y-[8px] override:[.cart-view_&]:gap-x-[16px]
  override:[.cart-view_&]:text-[length:13px] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:mt-[24px]
  override:[.cart-view_&_>_span]:text-[color:var(--cart-muted)] override:[.cart-view_&_strong]:[font-family:Arial,_sans-serif]
  override:[.cart-view_&_strong]:[overflow-wrap:anywhere] override:[.cart-view_&_strong]:[font-variant-numeric:tabular-nums]
  override:[.cart-view_&_strong]:[text-decoration-line:none] override:[.cart-view_&_strong]:[text-decoration-style:solid]
  override:[.cart-view_&_strong]:[text-decoration-color:currentColor] override:[.cart-view_&_strong]:[text-decoration-thickness:auto] override:[.co-page_&]:flex
  override:[.co-page_&]:flex-wrap override:[.co-page_&]:items-baseline override:[.co-page_&]:justify-between override:[.co-page_&]:gap-y-[8px]
  override:[.co-page_&]:gap-x-[16px] override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:mt-0
  override:[.co-page_&_>_span]:text-[color:var(--co-muted)] override:[.co-page_&_strong]:[font-family:Arial,_sans-serif]
  override:[.co-page_&_strong]:[overflow-wrap:anywhere] override:[.co-page_&_strong]:[font-variant-numeric:tabular-nums]
`}><span>Tạm tính</span><strong>{money(subtotal)}</strong></div>
        <div className={`
cart-summary-row cart-shipping
  component:flex component:flex-wrap component:items-baseline component:justify-between component:gap-y-[8px] component:gap-x-[12px] component:text-[length:13px]
  component:[line-height:22px] component:mt-[16px] component:[&_>_span]:text-[color:#626262] override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap
  override:[.cart-view_&]:items-baseline override:[.cart-view_&]:justify-between override:[.cart-view_&]:gap-y-[8px] override:[.cart-view_&]:gap-x-[16px]
  override:[.cart-view_&]:text-[length:13px] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:mt-[16px]
  override:[.cart-view_&_>_span]:text-[color:var(--cart-muted)] override:[.cart-view_&_strong]:[font-family:Arial,_sans-serif]
  override:[.cart-view_&_strong]:[overflow-wrap:anywhere] override:[.cart-view_&_strong]:[font-variant-numeric:tabular-nums]
  override:[.cart-view_&_strong]:[text-decoration-line:none] override:[.cart-view_&_strong]:[text-decoration-style:solid]
  override:[.cart-view_&_strong]:[text-decoration-color:currentColor] override:[.cart-view_&_strong]:[text-decoration-thickness:auto]
  override:[.cart-view_&_strong]:[font-weight:600] override:[.cart-view_&_strong]:text-[color:var(--cart-green)] override:[.co-page_&]:flex override:[.co-page_&]:flex-wrap
  override:[.co-page_&]:items-baseline override:[.co-page_&]:justify-between override:[.co-page_&]:gap-y-[8px] override:[.co-page_&]:gap-x-[16px]
  override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:mt-[16px] override:[.co-page_&_>_span]:text-[color:var(--co-muted)]
  override:[.co-page_&_strong]:[font-family:Arial,_sans-serif] override:[.co-page_&_strong]:[overflow-wrap:anywhere]
  override:[.co-page_&_strong]:[font-variant-numeric:tabular-nums] override:[.co-page_&_strong]:[font-weight:600] override:[.co-page_&_strong]:text-[color:var(--co-green)]
`}><span>Phí vận chuyển</span><strong>Miễn phí</strong></div>
        {appliedCoupon && <div role="status" className="override:mt-3 override:flex override:justify-between override:gap-2 override:text-sm override:text-[color:var(--co-green)]">
          <span className="override:break-all">Giảm giá ({appliedCoupon.code})</span><strong className="override:shrink-0">−{money(appliedCoupon.discountAmount)}</strong>
        </div>}
        <div className="co-total-region" aria-live="polite"><div className={`
cart-summary-row cart-total
  component:flex component:flex-wrap component:items-baseline component:justify-between component:gap-y-[8px] component:gap-x-[12px] component:text-[length:14px]
  component:[line-height:22px] component:mt-[22px] component:pt-[22px] component:[border-top-width:1px] component:[border-top-style:solid]
  component:[border-top-color:#d6d6d6] component:[font-weight:600] component:[&_>_span]:text-[color:#626262] component:[&_strong]:text-[length:18px]
  component:[&_strong]:[line-height:26px] override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap override:[.cart-view_&]:items-baseline
  override:[.cart-view_&]:justify-between override:[.cart-view_&]:gap-y-[8px] override:[.cart-view_&]:gap-x-[16px] override:[.cart-view_&]:text-[length:13px]
  override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:mt-[24px] override:[.cart-view_&]:pt-[24px] override:[.cart-view_&]:[border-top-width:1px]
  override:[.cart-view_&]:[border-top-style:solid] override:[.cart-view_&]:[border-top-color:var(--cart-border)] override:[.cart-view_&_>_span]:text-[color:var(--cart-ink)]
  override:[.cart-view_&_>_span]:[font-weight:600] override:[.cart-view_&_strong]:[font-family:Arial,_sans-serif] override:[.cart-view_&_strong]:[overflow-wrap:anywhere]
  override:[.cart-view_&_strong]:[font-variant-numeric:tabular-nums] override:[.cart-view_&_strong]:[text-decoration-line:none]
  override:[.cart-view_&_strong]:[text-decoration-style:solid] override:[.cart-view_&_strong]:[text-decoration-color:currentColor]
  override:[.cart-view_&_strong]:[text-decoration-thickness:auto] override:[.cart-view_&_strong]:text-[length:24px]
  override:[.cart-view_&_strong]:text-[color:var(--cart-red)] override:[.cart-view_&_strong]:[line-height:32px] override:[.cart-view_&_strong]:[font-weight:700]
  override:[.co-page_&]:flex override:[.co-page_&]:flex-wrap override:[.co-page_&]:items-baseline override:[.co-page_&]:justify-between override:[.co-page_&]:gap-y-[8px]
  override:[.co-page_&]:gap-x-[16px] override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:mt-[24px]
  override:[.co-page_&]:pt-[24px] override:[.co-page_&]:[border-top-width:1px] override:[.co-page_&]:[border-top-style:solid]
  override:[.co-page_&]:[border-top-color:var(--co-border)] override:[.co-page_&_>_span]:text-[color:var(--co-ink)] override:[.co-page_&_>_span]:[font-weight:600]
  override:[.co-page_&_strong]:[font-family:Arial,_sans-serif] override:[.co-page_&_strong]:[overflow-wrap:anywhere]
  override:[.co-page_&_strong]:[font-variant-numeric:tabular-nums] override:[.co-page_&_strong]:text-[length:24px] override:[.co-page_&_strong]:text-[color:var(--co-red)]
  override:[.co-page_&_strong]:[line-height:32px] override:[.co-page_&_strong]:[font-weight:700]
`}><span>Tổng thanh toán</span><strong>{money(total)}</strong></div><p className="co-selected-payment override:[.co-page_&]:mt-[8px] override:[.co-page_&]:text-[length:11px] override:[.co-page_&]:text-[color:var(--co-muted)] override:[.co-page_&]:[line-height:20px]">
          {paymentMethodLabel[paymentMethod]}
        </p></div>
        {failure && <div className={`
cart-error
  component:mt-[16px] component:[line-height:22px] component:text-[color:#991b1b] component:[padding:12px] component:[border-radius:8px] component:[border:1px_solid_#fecaca]
  component:[background:#fef2f2] override:[.cart-view_&]:mt-[24px] override:[.cart-view_&]:flex override:[.cart-view_&]:flex-wrap override:[.cart-view_&]:items-center
  override:[.cart-view_&]:gap-y-[8px] override:[.cart-view_&]:gap-x-[16px] override:[.cart-view_&]:[border-top-width:1px]
  override:[.cart-view_&]:[border-top-color:var(--cart-border)] override:[.cart-view_&]:[border-right-width:1px]
  override:[.cart-view_&]:[border-right-color:var(--cart-border)] override:[.cart-view_&]:[border-bottom-width:1px]
  override:[.cart-view_&]:[border-bottom-color:var(--cart-border)] override:[.cart-view_&]:[border-left-width:3px]
  override:[.cart-view_&]:[border-left-color:var(--cart-red)] override:[.cart-view_&]:text-[length:13px] override:[.cart-view_&]:text-[color:#b91c1c]
  override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[padding:16px] override:[.cart-view_&]:[border-radius:8px] override:[.cart-view_&]:[border-style:solid]
  override:[.cart-view_&]:[background:var(--cart-card)] override:[.co-page_&]:mt-[16px] override:[.co-page_&]:[border-top-width:1px]
  override:[.co-page_&]:[border-top-color:var(--co-border)] override:[.co-page_&]:[border-right-width:1px] override:[.co-page_&]:[border-right-color:var(--co-border)]
  override:[.co-page_&]:[border-bottom-width:1px] override:[.co-page_&]:[border-bottom-color:var(--co-border)] override:[.co-page_&]:[border-left-width:3px]
  override:[.co-page_&]:[border-left-color:var(--co-error)] override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:text-[color:var(--co-error)]
  override:[.co-page_&]:[line-height:22px] override:[.co-page_&]:[overflow-wrap:anywhere] override:[.co-page_&]:[padding:16px] override:[.co-page_&]:[border-radius:8px]
  override:[.co-page_&]:[border-style:solid] override:[.co-page_&]:[background:var(--co-card)]
`} role="alert" ref={alertRef} tabIndex={-1}><p>{failure.message}</p><div className={`
checkout-error-actions
  override:mt-[10px] override:flex override:flex-wrap override:[font-weight:600] override:underline-offset-[3px] override:[text-decoration-line:underline]
  override:[text-decoration-style:solid] override:[text-decoration-color:currentColor] override:[text-decoration-thickness:auto] override:[gap:14px]
  override:[.co-page_&]:mt-[12px] override:[.co-page_&]:flex override:[.co-page_&]:flex-wrap override:[.co-page_&]:gap-y-[8px] override:[.co-page_&]:gap-x-[16px]
  override:[.co-page_&]:text-[length:12px] override:[.co-page_&]:[line-height:20px] override:[.co-page_&]:[font-weight:600] override:[.co-page_&_button]:min-h-[36px]
  override:[.co-page_&_button]:text-[color:var(--co-brand)] override:[.co-page_&_button]:underline-offset-[3px] override:[.co-page_&_button]:[text-decoration-line:underline]
  override:[.co-page_&_button]:[text-decoration-style:solid] override:[.co-page_&_button]:[text-decoration-color:currentColor]
  override:[.co-page_&_button]:[text-decoration-thickness:auto]
`}><Link to="/don-hang-cua-toi">Kiểm tra đơn hàng của tôi</Link><button type="button" onClick={() => { setFailure(null); clearCoupon(couponCode); server.reload(); }}>Tải lại giỏ hàng</button></div></div>}
        <button className={`
primary-button cart-checkout
  component:inline-flex component:min-h-[44px] component:items-center component:justify-center component:text-[length:13px] component:text-[color:white]
  component:[line-height:22px] component:[font-weight:600] component:[transition:background_.15s] component:mt-[26px] component:w-full
  component:[padding:10px_24px_10px_24px] component:[border-radius:7px] component:[border:1px_solid_transparent] component:[gap:12px] component:[background:#242424]
  component:[&:hover]:[background:#414141] component:[&:disabled]:[cursor:wait] component:[&:disabled]:opacity-[.65] component:[.hero-copy_&]:mt-[28px]
  component:[.hero-copy_&]:min-h-[42px] component:[.hero-copy_&]:text-[length:12px] component:[.hero-copy_&]:[padding:9px_14px_9px_14px]
  component:[.catalog-filters_&]:mt-[4px] component:[.catalog-filters_&]:min-h-[40px] component:[.catalog-filters_&]:text-[length:13px]
  component:[.catalog-filters_&]:[padding:8px_12px_8px_12px] component:[.catalog-empty_&]:mt-[24px] component:[.integration-panel_&]:mt-[28px]
  component:[.cart-empty_>_&]:min-w-[220px] component:[.cart-empty_>_&]:text-[length:13px] component:max-767:[.cart-empty_>_&]:w-full
  component:max-767:[.cart-empty_>_&]:min-w-0 override:[.cart-view_&]:min-h-[48px] override:[.cart-view_&]:text-[length:14px]
  override:[.cart-view_&]:text-[color:var(--cart-card)] override:[.cart-view_&]:[line-height:24px] override:[.cart-view_&]:[font-weight:600]
  override:[.cart-view_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.cart-view_&]:mt-[24px] override:[.cart-view_&]:w-full
  override:[.cart-view_&]:[padding:11px_12px_11px_12px] override:[.cart-view_&]:[border-radius:10px] override:[.cart-view_&]:[border:1px_solid_var(--cart-brand)]
  override:[.cart-view_&]:[background:var(--cart-brand)] override:[.cart-view_&:hover:enabled]:[border-color:var(--cart-brand-hover)]
  override:[.cart-view_&:hover:enabled]:[background:var(--cart-brand-hover)] override:[.cart-view_a&:hover]:[border-color:var(--cart-brand-hover)]
  override:[.cart-view_a&:hover]:[background:var(--cart-brand-hover)] override:[.cart-view_&:active]:[transform:translateY(1px)]
  override:max-767:[.cart-view_.cart-summary_>_&]:hidden override:max-767:[.cart-view_.cart-mobile-checkout_&]:min-h-[48px]
  override:max-767:[.cart-view_.cart-mobile-checkout_&]:text-[length:12px] override:max-767:[.cart-view_.cart-mobile-checkout_&]:[line-height:20px]
  override:max-767:[.cart-view_.cart-mobile-checkout_&]:[padding:8px_10px_8px_10px] override:max-767:[.cart-view_.cart-mobile-checkout_&]:[margin:0px]
  override:motion-reduce:[.cart-view_&:active]:[transform:none] override:[.co-page_&]:min-h-[48px] override:[.co-page_&]:text-[length:14px]
  override:[.co-page_&]:text-[color:var(--co-card)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:[font-weight:600]
  override:[.co-page_&]:[transition:background-color_180ms,_border-color_180ms,_transform_180ms] override:[.co-page_&]:mt-[24px] override:[.co-page_&]:w-full
  override:[.co-page_&]:[padding:11px_16px_11px_16px] override:[.co-page_&]:[border-radius:10px] override:[.co-page_&]:[border:1px_solid_var(--co-brand)]
  override:[.co-page_&]:[background:var(--co-brand)] override:[.co-page_&:hover:enabled]:text-[color:var(--co-card)]
  override:[.co-page_&:hover:enabled]:[border-color:var(--co-brand-hover)] override:[.co-page_&:hover:enabled]:[background:var(--co-brand-hover)]
  override:[.co-page_a&:hover]:text-[color:var(--co-card)] override:[.co-page_a&:hover]:[border-color:var(--co-brand-hover)]
  override:[.co-page_a&:hover]:[background:var(--co-brand-hover)] override:[.co-page_&:active:enabled]:[transform:translateY(1px)]
  override:[.co-page_&:disabled]:[cursor:not-allowed] override:[.co-page_&:disabled]:text-[color:var(--co-disabled)] override:[.co-page_&:disabled]:opacity-[1]
  override:[.co-page_&:disabled]:[border-color:var(--co-border)] override:[.co-page_&:disabled]:[background:var(--co-surface)]
  override:motion-reduce:[.co-page_&:active:enabled]:[transform:none] override:[.admin-shell_&]:[background:var(--color-brand)]
  override:[.admin-access-page_&]:[background:var(--color-brand)] override:[.admin-shell_&:hover]:[background:#1d4ed8]
  override:[.admin-access-page_&:hover]:[background:#1d4ed8] override:[.category-form-actions_&]:[padding:10px_18px_10px_18px]
  override:[.product-actions_&]:[padding:10px_16px_10px_16px] override:[.product-actions_&]:[border-radius:7px] override:[.admin-users-search_&]:min-h-[40px]
  override:[.admin-users-search_&]:text-[length:13px] override:[.admin-users-search_&]:[padding:8px_16px_8px_16px] override:max-767:[.admin-users-search_&]:min-h-[44px]
  override:[.profile-card_&]:self-start
`} type="submit" aria-busy={pending} disabled={pending || couponBusy || unavailable || Boolean(failure) || Boolean(unavailableReasons[paymentMethod])}>
          {pending ? 'Đang xử lý...' : selectedGateway ? `Đặt hàng và thanh toán ${selectedGateway}` : 'Xác nhận đặt hàng'}
        </button>
        <p className={`
cart-summary-note
  component:mt-[12px] component:text-[length:11px] component:text-[color:var(--color-muted)] component:[line-height:18px] override:[.cart-view_&]:mt-[16px]
  override:[.cart-view_&]:flex override:[.cart-view_&]:items-start override:[.cart-view_&]:text-[length:11px] override:[.cart-view_&]:text-[color:var(--cart-muted)]
  override:[.cart-view_&]:[line-height:20px] override:[.cart-view_&]:[gap:8px] override:[.co-page_&]:mt-[12px] override:[.co-page_&]:text-[length:11px]
  override:[.co-page_&]:text-[color:var(--co-muted)] override:[.co-page_&]:[line-height:20px]
`}>Toàn bộ sản phẩm trong giỏ sẽ được đặt. Đơn hàng chỉ được tạo sau khi bạn xác nhận.</p>
      </aside>
    </form>
  </>;
}

export default function CheckoutPage() {
  const session = useAuthSession();
  useEffect(() => { document.title = 'Đặt hàng | TECHSTORE'; return () => { document.title = 'TECHSTORE'; }; }, []);
  return <div className={`
store-container cart-page co-page
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:pt-[24px] component:pb-[44px]
  component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)] component:max-767:pt-[20px] component:max-767:pb-[32px] override:[--co-brand:#2563eb]
  override:[--co-brand-hover:#2159d4] override:[--co-ink:#1f1f1f] override:[--co-muted:#5f5f5f] override:[--co-disabled:#767676] override:[--co-border:#e6e4df]
  override:[--co-border-hover:#cfcbc3] override:[--co-card:#ffffff] override:[--co-surface:#f7f6f3] override:[--co-unavailable:#faf9f7]
  override:[--co-unavailable-border:#eeece7] override:[--co-red:#dc2626] override:[--co-error:#b91c1c] override:[--co-green:#166534] override:pt-[24px] override:pb-[80px]
  override:text-[color:var(--co-ink)] override:[&_:focus-visible]:[outline:2px_solid_var(--co-brand)] override:[&_:focus-visible]:[outline-offset:4px]
  override:[&_a]:text-[color:var(--co-brand)] override:[&_a:hover]:text-[color:var(--co-brand-hover)] override:max-767:pt-[16px] override:max-767:pb-[64px]
  override:motion-reduce:[&_*]:[animation-name:none]! override:motion-reduce:[&_*]:[animation-duration:0s]! override:motion-reduce:[&_*]:[animation-timing-function:ease]!
  override:motion-reduce:[&_*]:[animation-delay:0s]! override:motion-reduce:[&_*]:[animation-iteration-count:1]! override:motion-reduce:[&_*]:[animation-direction:normal]!
  override:motion-reduce:[&_*]:[animation-fill-mode:none]! override:motion-reduce:[&_*]:[animation-play-state:running]! override:motion-reduce:[&_*]:[transition:none]!
  override:motion-reduce:[&_*::before]:[animation-name:none]! override:motion-reduce:[&_*::before]:[animation-duration:0s]!
  override:motion-reduce:[&_*::before]:[animation-timing-function:ease]! override:motion-reduce:[&_*::before]:[animation-delay:0s]!
  override:motion-reduce:[&_*::before]:[animation-iteration-count:1]! override:motion-reduce:[&_*::before]:[animation-direction:normal]!
  override:motion-reduce:[&_*::before]:[animation-fill-mode:none]! override:motion-reduce:[&_*::before]:[animation-play-state:running]!
  override:motion-reduce:[&_*::before]:[transition:none]!
`}><nav className={`
breadcrumb
  component:flex component:flex-wrap component:text-[length:12px] component:text-[color:var(--color-muted)] component:[line-height:22px] component:[gap:12px]
  component:[&_a:hover]:text-[color:var(--color-brand)] component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[line-height:22px]
  component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&_a]:text-[color:var(--cart-brand)]
  override:[.cart-view_&_a:hover]:text-[color:var(--cart-brand-hover)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:text-[color:var(--co-muted)]
`} aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><Link to={paths.cart}>Giỏ hàng</Link><span aria-hidden="true">/</span><span aria-current="page">Đặt hàng</span></nav>
    {session ? <CheckoutContent key={session.token} session={session} /> : <section className={`
cart-empty
  component:mt-[24px] component:flex component:min-h-[190px] component:items-center component:[padding:28px] component:[border-radius:12px]
  component:[border:1px_solid_var(--color-line)] component:[gap:28px] component:[background:#f7f7f7] component:[&_>_div]:min-w-0 component:[&_>_div]:flex-[1]
  component:[&_h2]:text-[length:22px] component:[&_h2]:[line-height:32px] component:[&_h2]:[font-weight:700] component:[&_p]:mt-[10px] component:[&_p]:text-[length:13px]
  component:[&_p]:text-[color:var(--color-muted)] component:[&_p]:[line-height:22px] component:max-1023:flex-wrap component:max-767:flex-col component:max-767:text-center
  component:max-767:[padding:28px_20px_28px_20px] component:max-767:[gap:20px] component:max-767:[&_h2]:text-[length:20px] component:max-767:[&_h2]:[line-height:28px]
  override:[.cart-view_&]:flex override:[.cart-view_&]:min-h-[50vh] override:[.cart-view_&]:w-[min(100%,_480px)] override:[.cart-view_&]:flex-col
  override:[.cart-view_&]:items-center override:[.cart-view_&]:justify-center override:[.cart-view_&]:text-center override:[.cart-view_&]:[padding:32px_16px_32px_16px]
  override:[.cart-view_&]:[margin:24px_auto_0_auto] override:[.cart-view_&]:[border-radius:0] override:[.cart-view_&]:[border:0_none_currentColor]
  override:[.cart-view_&]:[gap:24px] override:[.cart-view_&]:[background:var(--cart-card)] override:[.cart-view_&_>_div]:flex-[0_1_auto]
  override:[.cart-view_&_h2]:text-[length:24px] override:[.cart-view_&_h2]:text-[color:var(--cart-ink)] override:[.cart-view_&_h2]:[line-height:32px]
  override:[.cart-view_&_h2]:[font-weight:700] override:[.cart-view_&_h2]:[--tw-tracking:-.4px] override:[.cart-view_&_h2]:tracking-[-.4px]
  override:[.cart-view_&_p]:mt-[12px] override:[.cart-view_&_p]:text-[length:14px] override:[.cart-view_&_p]:text-[color:var(--cart-muted)]
  override:[.cart-view_&_p]:[line-height:24px] override:max-767:[.cart-view_&_h2]:text-[length:22px] override:max-767:[.cart-view_&_h2]:[line-height:30px]
  override:[.co-page_&]:flex override:[.co-page_&]:min-h-[50vh] override:[.co-page_&]:flex-col override:[.co-page_&]:justify-center override:[.co-page_&]:items-center
  override:[.co-page_&]:text-center override:[.co-page_&]:[padding:32px_24px_32px_24px] override:[.co-page_&]:[border:0_none_currentColor] override:[.co-page_&]:[gap:24px]
  override:[.co-page_&]:[background:var(--co-card)] override:[.co-page_&_>_div]:max-w-[52ch] override:[.co-page_&_>_div]:flex-[0_1_auto]
  override:[.co-page_&_h1]:text-[length:24px] override:[.co-page_&_h1]:[line-height:32px] override:[.co-page_&_h1]:[font-weight:650]
  override:[.co-page_&_h2]:text-[length:24px] override:[.co-page_&_h2]:[line-height:32px] override:[.co-page_&_h2]:[font-weight:650]
  override:[.co-page_&_p]:text-[length:14px] override:[.co-page_&_p]:text-[color:var(--co-muted)] override:[.co-page_&_p]:[line-height:24px]
`}><div><h1>Đăng nhập để đặt hàng</h1><p>Vui lòng đăng nhập để xác nhận giỏ hàng và thông tin giao hàng.</p></div><Link className={`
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
`} to={paths.login} state={{ returnTo: paths.checkout }}>Đăng nhập</Link></section>}
  </div>;
}
