import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import CartProductImage from '../components/cart/CartProductImage.jsx';
import { categories, categoryPath, paths } from '../config/storefront.js';
import { useAuthSession } from '../services/authSession.js';
import { useServerCart } from '../services/useServerCart.js';
import { cartItemIssue, money } from '../services/cartPresentation.js';
import './cart.css';
import './cart-page.css';

const benefits = [
  { icon: 'shield', label: 'Sản phẩm chính hãng' },
  { icon: 'truck', label: 'Giao hàng toàn quốc' },
  { icon: 'payment', label: 'Thanh toán khi nhận hàng' },
];

function CartDetailIcon({ name }) {
  return <svg className="cart-detail-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'trash' ? <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" /></>
      : <><rect x="2" y="5" width="20" height="15" rx="2" /><path d="M2 9h20m-5 5h2M5 5V3h13" /></>}
  </svg>;
}

function CartBenefits() {
  return <ul className="cart-benefits" aria-label="Cam kết TechStore">{benefits.map(({ icon, label }) => <li key={icon}>
    {icon === 'payment' ? <CartDetailIcon name="payment" /> : <StoreIcon name={icon} size={20} />}<span>{label}</span>
  </li>)}</ul>;
}

function CartCheckoutAction({ disabled }) {
  return disabled ? <button type="button" className="primary-button cart-checkout" disabled>Tiến hành đặt hàng</button>
    : <Link className="primary-button cart-checkout" to={paths.checkout}>Tiến hành đặt hàng</Link>;
}

function CartLoading() {
  return <section className="cart-loading" role="status" aria-busy="true">
    <p className="cart-sr-only">Đang tải giỏ hàng…</p>
    <div className="cart-loading-layout" aria-hidden="true"><div className="cart-loading-items">{[0, 1, 2].map(index => <div className="cart-skeleton-item" key={index}>
      <span className="cart-skeleton cart-skeleton-image" /><div><span className="cart-skeleton cart-skeleton-name" /><span className="cart-skeleton cart-skeleton-line" /></div>
    </div>)}</div><div className="cart-skeleton cart-skeleton-summary" /></div>
  </section>;
}

function CartQuantity({ item, busy, onUpdate }) {
  const [draft, setDraft] = useState(String(item.quantity));
  useEffect(() => setDraft(String(item.quantity)), [item.quantity]);
  const max = Math.min(99, item.stock);
  const disabled = busy || !item.isAvailable || max < 1;
  async function commit() {
    if (disabled) return;
    const quantity = Math.max(1, Math.min(max, Math.floor(Number(draft) || 1)));
    setDraft(String(quantity));
    if (quantity !== item.quantity && !(await onUpdate(quantity))) setDraft(String(item.quantity));
  }
  return <div className="cart-quantity" role="group" aria-label={`Số lượng ${item.productTitle}`}>
    <button type="button" aria-label={`Giảm số lượng ${item.productTitle}`} disabled={disabled || item.quantity <= 1} onClick={() => onUpdate(Math.min(max, item.quantity - 1))}>−</button>
    <input aria-label={`Số lượng ${item.productTitle}`} type="number" inputMode="numeric" min="1" max={max || 1} step="1" value={draft} disabled={disabled}
      onChange={event => setDraft(event.target.value)} onBlur={commit} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); commit(); } }} />
    <button type="button" aria-label={`Tăng số lượng ${item.productTitle}`} disabled={disabled || item.quantity >= max} onClick={() => onUpdate(item.quantity + 1)}>+</button>
  </div>;
}

function CartItem({ item, busy, onUpdate, onRemove }) {
  const issue = cartItemIssue(item);
  const lowStock = item.isAvailable && item.stock > 0 && item.stock <= 5;
  return <li className="cart-item">
    <div className="cart-product">
      <CartProductImage key={item.imageUrl} src={item.imageUrl} name={item.productTitle} />
      <div className="cart-product-info">
        {item.productSlug ? <Link className="cart-product-name" to={`${paths.products}/${encodeURIComponent(item.productSlug)}`}>{item.productTitle}</Link> : <span className="cart-product-name">{item.productTitle}</span>}
        <p className={issue || lowStock ? 'cart-stock cart-item-warning' : 'cart-stock'}>{issue || `${lowStock ? 'Chỉ còn' : 'Còn'} ${item.stock} sản phẩm`}</p>
      </div>
    </div>
    <div className="cart-unit-price"><span className="cart-mobile-label">Đơn giá</span><span>{money(item.unitPrice)}</span></div>
    <div className="cart-item-quantity"><span className="cart-mobile-label">Số lượng</span><CartQuantity item={item} busy={busy} onUpdate={quantity => onUpdate(item.productId, quantity)} /></div>
    <div className="cart-line-total"><span className="cart-mobile-label">Thành tiền</span><strong>{money(item.unitPrice * item.quantity)}</strong></div>
    <button type="button" className="cart-remove" aria-label={`Xóa ${item.productTitle}`} title={`Xóa ${item.productTitle}`} disabled={busy} onClick={() => onRemove(item.productId)}><CartDetailIcon name="trash" /></button>
    {item.isAvailable && item.stock > 0 && item.quantity >= item.stock && <p className="cart-limit-message" role="status">Đã đạt số lượng tối đa trong kho</p>}
  </li>;
}

export default function CartPage() {
  const navigate = useNavigate();
  const session = useAuthSession();
  const server = useServerCart(session?.token);
  const { cart, status, error, busy } = server;
  const unavailable = cart.items.some(item => cartItemIssue(item));
  useEffect(() => { document.title = 'Giỏ hàng | TECHSTORE'; return () => { document.title = 'TECHSTORE'; }; }, []);
  return <div className="store-container cart-page cart-view">
    <nav className="breadcrumb" aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Giỏ hàng</span></nav>
    <header className="cart-heading"><div className="cart-heading-title">
      <button type="button" className="cart-back" aria-label="Quay lại" title="Quay lại" onClick={() => {
        if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
        else navigate(paths.products);
      }}><StoreIcon name="arrow" size={20} /></button>
      <h1 id="cart-title">Giỏ hàng của bạn</h1>
    </div>{session && status === 'ready'
      ? cart.items.length > 0 && <p>{cart.totalQuantity} sản phẩm trong giỏ</p>
      : <p>Kiểm tra lựa chọn trước khi đặt hàng</p>}</header>
    {!session ? <section className="cart-empty"><span className="cart-empty-icon"><StoreIcon name="cart" size={48} /></span><div><h2>Đăng nhập để xem giỏ hàng</h2><p>Giỏ hàng được lưu theo tài khoản của bạn.</p></div><Link className="primary-button" to={paths.login} state={{ returnTo: paths.cart }}>Đăng nhập</Link></section>
      : status === 'loading' ? <CartLoading />
      : status === 'error' ? <section className="cart-empty"><div><h2>Chưa tải được giỏ hàng</h2><p role="alert">{error}</p></div><button className="primary-button" onClick={server.reload}>Thử lại</button></section>
      : cart.items.length === 0 ? <section className="cart-empty"><span className="cart-empty-icon"><StoreIcon name="cart" size={48} /></span><div><h2>Giỏ hàng của bạn đang trống</h2><p>Khám phá và chọn sản phẩm bạn yêu thích.</p></div>
        <nav className="cart-empty-categories" aria-label="Khám phá danh mục">{categories.slice(0, 3).map(category => <Link key={category.slug} to={categoryPath(category.slug)}>{category.label}</Link>)}</nav>
      </section>
      : <>
        {error && <div className="cart-error" role="alert"><p>{error}</p><button type="button" className="view-all" disabled={busy} onClick={server.reload}>Tải lại giỏ hàng</button></div>}
        <div className="cart-layout" aria-busy={busy}>
          <section className="cart-products" aria-label="Sản phẩm trong giỏ hàng"><div className="cart-list-header" aria-hidden="true"><span>SẢN PHẨM</span><span>ĐƠN GIÁ</span><span>SỐ LƯỢNG</span><span>THÀNH TIỀN</span><span /></div>
            <ul className="cart-items">{cart.items.map(item => <CartItem key={item.productId} item={item} busy={busy} onUpdate={server.updateQuantity} onRemove={server.removeItem} />)}</ul>
            <CartBenefits />
          </section>
          <aside className="cart-summary" aria-labelledby="cart-summary-title"><h2 id="cart-summary-title">Tóm tắt đơn hàng</h2>
            <div className="cart-summary-row cart-subtotal"><span>Tạm tính ({cart.totalQuantity} sản phẩm)</span><strong>{money(cart.totalAmount)}</strong></div>
            <div className="cart-summary-row cart-shipping"><span>Phí vận chuyển</span><strong>Miễn phí</strong></div>
            <div className="cart-promo">
              <div className="cart-promo-heading"><label htmlFor="cart-discount-code">Mã giảm giá</label><span>Đang phát triển</span></div>
              <div className="cart-promo-controls"><input id="cart-discount-code" type="text" placeholder="Nhập mã giảm giá" autoComplete="off" aria-describedby="cart-discount-note" /><button type="button" disabled title="Tính năng đang phát triển">Áp dụng</button></div>
              <p id="cart-discount-note">Tính năng đang phát triển, mã chưa được áp dụng vào đơn hàng.</p>
            </div>
            <div className="cart-summary-row cart-total" aria-live="polite"><span>Tổng thanh toán</span><strong>{money(cart.totalAmount)}</strong></div>
            <CartCheckoutAction disabled={busy || unavailable} />
            {unavailable && <p className="cart-item-warning mt-3" role="alert">Vui lòng xóa sản phẩm không còn bán hoặc điều chỉnh số lượng trước khi đặt hàng.</p>}
            <p className="cart-summary-note"><CartDetailIcon name="payment" /><span>Thanh toán khi nhận hàng (COD). Giá và tồn kho được kiểm tra lại khi đặt hàng.</span></p>
          </aside>
        </div>
        <div className="cart-mobile-checkout" aria-label="Thanh toán giỏ hàng"><div className="cart-mobile-total" aria-live="polite"><span>Tổng thanh toán</span><strong>{money(cart.totalAmount)}</strong></div><CartCheckoutAction disabled={busy || unavailable} /></div>
      </>}
  </div>;
}
