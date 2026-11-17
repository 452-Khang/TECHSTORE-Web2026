import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import { paths } from '../config/storefront.js';
import { useAuthSession } from '../services/authSession.js';
import { getCart, removeCartItem, updateCartItem } from '../services/cartApi.js';
import { cartQuantityLimit, demoCoupon, getCartTotals } from '../services/cartTotals.js';
import './cart.css';

const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);
const emptyCart = { items: [], totalQuantity: 0, totalAmount: 0 };

// TM-05: giỏ hàng lưu trong CSDL (cart_items), mọi thao tác đi qua /api/cart.
function useServerCart(token) {
  const [cart, setCart] = useState(emptyCart);
  const [status, setStatus] = useState(token ? 'loading' : 'idle');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!token) {
      setCart(emptyCart);
      setStatus('idle');
      setError('');
      return undefined;
    }
    const controller = new AbortController();
    setStatus('loading');
    getCart(token, controller.signal)
      .then((data) => { setCart(data); setError(''); setStatus('ready'); })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err.message);
        setStatus('error');
      });
    return () => controller.abort();
  }, [token, version]);

  async function run(action) {
    if (busy) return false;
    setBusy(true);
    try {
      setCart(await action(token));
      setError('');
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return {
    cart,
    status,
    error,
    busy,
    reload: () => setVersion((value) => value + 1),
    updateQuantity: (productId, quantity) => run((t) => updateCartItem(t, productId, quantity)),
    removeItem: (productId) => run((t) => removeCartItem(t, productId)),
  };
}

function CartQuantity({ item, busy, onUpdate }) {
  const [draft, setDraft] = useState(String(item.quantity));
  useEffect(() => setDraft(String(item.quantity)), [item.quantity]);
  // Không vượt tồn kho; máy chủ vẫn kiểm tra lại và trả lỗi tiếng Việt nếu bị gửi vượt mức.
  const max = Math.min(cartQuantityLimit, item.stock > 0 ? item.stock : cartQuantityLimit);

  async function commit() {
    const quantity = Math.max(1, Math.min(cartQuantityLimit, Math.floor(Number(draft) || 1)));
    setDraft(String(quantity));
    if (quantity !== item.quantity && !(await onUpdate(quantity))) setDraft(String(item.quantity));
  }

  return <div className="cart-quantity" role="group" aria-label={'Số lượng ' + item.productTitle}>
    <button type="button" aria-label={'Giảm số lượng ' + item.productTitle} disabled={busy || item.quantity <= 1} onClick={() => onUpdate(item.quantity - 1)}>−</button>
    <input aria-label={'Số lượng ' + item.productTitle} type="number" inputMode="numeric" min="1" max={max} step="1" value={draft} disabled={busy} onChange={(event) => setDraft(event.target.value)} onBlur={commit} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); commit(); } }} />
    <button type="button" aria-label={'Tăng số lượng ' + item.productTitle} disabled={busy || item.quantity >= max} onClick={() => onUpdate(item.quantity + 1)}>+</button>
  </div>;
}

function CartItem({ item, busy, onUpdate, onRemove }) {
  return <li className="cart-item">
    <div className="cart-product">
      <div className="cart-product-image" aria-hidden="true"><StoreIcon name="products" size={46} /></div>
      <div className="cart-product-info">
        <span className="cart-product-name">{item.productTitle}</span>
        <p className="cart-stock">{item.stock > 0 ? 'Còn ' + item.stock + ' sản phẩm' : 'Hết hàng'}</p>
      </div>
    </div>
    <div className="cart-unit-price"><span className="cart-mobile-label">Đơn giá</span><span>{money(item.unitPrice)}</span></div>
    <div className="cart-item-quantity"><span className="cart-mobile-label">Số lượng</span><CartQuantity item={item} busy={busy} onUpdate={(quantity) => onUpdate(item.productId, quantity)} /></div>
    <div className="cart-line-total"><div><span className="cart-mobile-label">Thành tiền</span><strong>{money(item.unitPrice * item.quantity)}</strong></div><button type="button" className="cart-remove" aria-label={'Xóa ' + item.productTitle} disabled={busy} onClick={() => onRemove(item.productId)}>Xóa</button></div>
  </li>;
}

function CartContent({ server, session }) {
  const { cart, status, error, busy } = server;
  const owner = session?.user?.email || session?.user?.fullName;
  const couponKey = owner ? 'techstore.cart-coupon:' + owner : null;
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try { return couponKey && sessionStorage.getItem(couponKey) === demoCoupon ? demoCoupon : ''; }
    catch { return ''; }
  });
  const [couponInput, setCouponInput] = useState(appliedCoupon);
  const [couponError, setCouponError] = useState('');
  const totals = getCartTotals(cart.items.map((item) => ({ price: item.unitPrice, quantity: item.quantity })), appliedCoupon);
  const hasItems = cart.items.length > 0;

  function applyCoupon(event) {
    event.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code !== demoCoupon) {
      setCouponError(code ? 'Mã giảm giá không hợp lệ. Bạn có thể dùng TECH100 (demo).' : 'Vui lòng nhập mã giảm giá.');
      return;
    }
    try { if (couponKey) sessionStorage.setItem(couponKey, code); }
    catch { setCouponError('Chưa thể lưu mã giảm giá. Vui lòng thử lại.'); return; }
    setAppliedCoupon(code);
    setCouponInput(code);
    setCouponError('');
  }

  if (session && status === 'loading') {
    return <p role="status" className="cart-heading">Đang tải giỏ hàng…</p>;
  }
  if (session && status === 'error') {
    return <section className="cart-empty" aria-labelledby="cart-error-title">
      <div><h2 id="cart-error-title">Chưa tải được giỏ hàng</h2><p role="alert">{error}</p></div>
      <button type="button" className="primary-button" onClick={server.reload}>Thử lại</button>
    </section>;
  }

  return <>
    <header className="cart-heading"><h1 id="cart-title">Giỏ hàng của bạn</h1><p>{cart.totalQuantity} sản phẩm trong giỏ · Kiểm tra lựa chọn trước khi thanh toán</p></header>
    {error && <p className="cart-error" role="alert">{error}</p>}
    {hasItems ? <>
      <div className="cart-layout">
        <section className="cart-products" aria-label="Sản phẩm trong giỏ hàng">
          <div className="cart-list-header" aria-hidden="true"><span>SẢN PHẨM</span><span>ĐƠN GIÁ</span><span>SỐ LƯỢNG</span><span>THÀNH TIỀN</span></div>
          <ul className="cart-items">{cart.items.map((item) => <CartItem key={item.productId} item={item} busy={busy} onUpdate={server.updateQuantity} onRemove={server.removeItem} />)}</ul>
          <Link className="cart-continue" to={paths.products}>← Tiếp tục mua sắm</Link>
        </section>
        <aside className="cart-summary" aria-labelledby="cart-summary-title">
          <h2 id="cart-summary-title">Tóm tắt đơn hàng</h2>
          <div className="cart-summary-row cart-subtotal"><span>Tạm tính ({totals.count} sản phẩm)</span><strong>{money(totals.subtotal)}</strong></div>
          <form className="cart-coupon" onSubmit={applyCoupon} noValidate>
            <label htmlFor="cart-coupon-code">Mã giảm giá</label>
            <div className="cart-coupon-controls"><input id="cart-coupon-code" name="coupon" value={couponInput} maxLength={30} placeholder="Nhập mã giảm giá" autoComplete="off" aria-invalid={Boolean(couponError)} aria-describedby={couponError ? 'cart-coupon-error' : appliedCoupon ? 'cart-coupon-notice' : undefined} onChange={(event) => { setCouponInput(event.target.value); setCouponError(''); }} /><button type="submit">Áp dụng</button></div>
            {couponError && <p className="cart-coupon-error" id="cart-coupon-error" role="alert">{couponError}</p>}
            {appliedCoupon && <p className="cart-coupon-notice" id="cart-coupon-notice" role="status">Đã áp dụng {appliedCoupon} · Giảm {money(totals.discount)} (demo)</p>}
          </form>
          <div className="cart-summary-row cart-discount"><span>Giảm giá</span><strong>{totals.discount ? '−' : ''}{money(totals.discount)}</strong></div>
          <div className="cart-summary-row cart-shipping"><span>Phí vận chuyển</span><strong>Miễn phí</strong></div>
          <div className="cart-summary-row cart-total" aria-live="polite"><span>Tổng thanh toán</span><strong>{money(totals.total)}</strong></div>
          <Link className="primary-button cart-checkout" to={paths.checkout}>Tiến hành thanh toán</Link>
          <p className="cart-summary-note">Giá và ưu đãi minh họa · Đã gồm phí vận chuyển</p>
        </aside>
      </div>
      <ul className="cart-benefits" aria-label="Cam kết TechStore"><li>✓ Sản phẩm chính hãng</li><li>✓ Giao hàng toàn quốc</li><li>✓ Đổi trả dễ dàng</li></ul>
    </> : <section className="cart-empty" aria-labelledby="cart-empty-title">
      <StoreIcon name="cart" size={72} />
      <div><h2 id="cart-empty-title">Giỏ hàng của bạn đang trống</h2><p>Khám phá sản phẩm và thêm những thiết bị bạn yêu thích.</p>{!session && <p><Link className="cart-login" to={paths.login} state={{ returnTo: paths.cart }}>Đăng nhập</Link> để xem giỏ hàng của bạn.</p>}</div>
      <Link className="primary-button" to={paths.products}>Tiếp tục mua sắm</Link>
    </section>}
  </>;
}

export default function CartPage() {
  const session = useAuthSession();
  const server = useServerCart(session?.token);
  useEffect(() => { document.title = 'Giỏ hàng | TECHSTORE'; return () => { document.title = 'TECHSTORE'; }; }, []);
  return <div className="store-container cart-page"><nav className="breadcrumb" aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Giỏ hàng</span></nav><CartContent key={session?.user?.email || session?.user?.fullName || 'guest'} server={server} session={session} /></div>;
}