import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import CartProductImage from '../components/cart/CartProductImage.jsx';
import { paths } from '../config/storefront.js';
import { useAuthSession } from '../services/authSession.js';
import { useServerCart } from '../services/useServerCart.js';
import { cartItemIssue, money } from '../services/cartPresentation.js';
import './cart.css';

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
  return <li className="cart-item">
    <div className="cart-product">
      <CartProductImage key={item.imageUrl} src={item.imageUrl} name={item.productTitle} />
      <div className="cart-product-info">
        {item.productSlug ? <Link className="cart-product-name" to={`${paths.products}/${encodeURIComponent(item.productSlug)}`}>{item.productTitle}</Link> : <span className="cart-product-name">{item.productTitle}</span>}
        <p className={issue ? 'cart-stock cart-item-warning' : 'cart-stock'}>{issue || `Còn ${item.stock} sản phẩm`}</p>
      </div>
    </div>
    <div className="cart-unit-price"><span className="cart-mobile-label">Đơn giá</span><span>{money(item.unitPrice)}</span></div>
    <div className="cart-item-quantity"><span className="cart-mobile-label">Số lượng</span><CartQuantity item={item} busy={busy} onUpdate={quantity => onUpdate(item.productId, quantity)} /></div>
    <div className="cart-line-total"><div><span className="cart-mobile-label">Thành tiền</span><strong>{money(item.unitPrice * item.quantity)}</strong></div>
      <button type="button" className="cart-remove" aria-label={`Xóa ${item.productTitle}`} disabled={busy} onClick={() => onRemove(item.productId)}>Xóa</button></div>
  </li>;
}

export default function CartPage() {
  const session = useAuthSession();
  const server = useServerCart(session?.token);
  const { cart, status, error, busy } = server;
  const unavailable = cart.items.some(item => cartItemIssue(item));
  useEffect(() => { document.title = 'Giỏ hàng | TECHSTORE'; return () => { document.title = 'TECHSTORE'; }; }, []);
  return <div className="store-container cart-page">
    <nav className="breadcrumb" aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Giỏ hàng</span></nav>
    <header className="cart-heading"><h1 id="cart-title">Giỏ hàng của bạn</h1><p>{session && status === 'ready' ? `${cart.totalQuantity} sản phẩm trong giỏ` : 'Kiểm tra lựa chọn trước khi đặt hàng'}</p></header>
    {!session ? <section className="cart-empty"><StoreIcon name="cart" size={64} /><div><h2>Đăng nhập để xem giỏ hàng</h2><p>Giỏ hàng được lưu theo tài khoản của bạn.</p></div><Link className="primary-button" to={paths.login} state={{ returnTo: paths.cart }}>Đăng nhập</Link></section>
      : status === 'loading' ? <p className="cart-loading" role="status">Đang tải giỏ hàng…</p>
      : status === 'error' ? <section className="cart-empty"><div><h2>Chưa tải được giỏ hàng</h2><p role="alert">{error}</p></div><button className="primary-button" onClick={server.reload}>Thử lại</button></section>
      : cart.items.length === 0 ? <section className="cart-empty"><StoreIcon name="cart" size={64} /><div><h2>Giỏ hàng của bạn đang trống</h2><p>Khám phá và chọn sản phẩm bạn yêu thích.</p></div><Link className="primary-button" to={paths.products}>Tiếp tục mua sắm</Link></section>
      : <>
        {error && <div className="cart-error" role="alert"><p>{error}</p><button type="button" className="view-all" disabled={busy} onClick={server.reload}>Tải lại giỏ hàng</button></div>}
        <div className="cart-layout" aria-busy={busy}>
          <section className="cart-products" aria-label="Sản phẩm trong giỏ hàng"><div className="cart-list-header" aria-hidden="true"><span>SẢN PHẨM</span><span>ĐƠN GIÁ</span><span>SỐ LƯỢNG</span><span>THÀNH TIỀN</span></div>
            <ul className="cart-items">{cart.items.map(item => <CartItem key={item.productId} item={item} busy={busy} onUpdate={server.updateQuantity} onRemove={server.removeItem} />)}</ul>
            <Link className="cart-continue" to={paths.products}>← Tiếp tục mua sắm</Link>
          </section>
          <aside className="cart-summary" aria-labelledby="cart-summary-title"><h2 id="cart-summary-title">Tóm tắt đơn hàng</h2>
            <div className="cart-summary-row cart-subtotal"><span>Tạm tính ({cart.totalQuantity} sản phẩm)</span><strong>{money(cart.totalAmount)}</strong></div>
            <div className="cart-summary-row cart-shipping"><span>Phí vận chuyển</span><strong>Miễn phí</strong></div>
            <div className="cart-summary-row cart-total" aria-live="polite"><span>Tổng thanh toán</span><strong>{money(cart.totalAmount)}</strong></div>
            {busy || unavailable ? <button className="primary-button cart-checkout" disabled>Tiến hành đặt hàng</button> : <Link className="primary-button cart-checkout" to={paths.checkout}>Tiến hành đặt hàng</Link>}
            {unavailable && <p className="cart-item-warning mt-3" role="alert">Vui lòng xóa sản phẩm không còn bán hoặc điều chỉnh số lượng trước khi đặt hàng.</p>}
            <p className="cart-summary-note">Thanh toán khi nhận hàng (COD). Giá và tồn kho được kiểm tra lại khi đặt hàng.</p>
          </aside>
        </div>
        <ul className="cart-benefits" aria-label="Cam kết TechStore"><li>✓ Sản phẩm chính hãng</li><li>✓ Giao hàng toàn quốc</li><li>✓ Thanh toán khi nhận hàng</li></ul>
      </>}
  </div>;
}
