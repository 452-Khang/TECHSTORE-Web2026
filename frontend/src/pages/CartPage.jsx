import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StoreIcon from '../components/StoreIcon.jsx';
import { paths } from '../config/storefront.js';
import { getProductDetail } from '../data/productDetails.js';
import { useAuthSession } from '../services/authSession.js';
import { usePreviewCart } from '../services/previewCart.js';
import { cartQuantityLimit, demoCoupon, getCartTotals } from '../services/cartTotals.js';
import './cart.css';

const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);
const icons = { laptop: 'laptop', pc: 'desktop', 'dien-thoai': 'dien-thoai', 'tai-nghe': 'tai-nghe', 'phu-kien': 'phu-kien', 'o-cung': 'o-cung' };

function CartQuantity({ item, onUpdate }) {
  const [draft, setDraft] = useState(String(item.quantity));
  useEffect(() => setDraft(String(item.quantity)), [item.quantity]);
  function commit() {
    const quantity = Math.max(1, Math.min(cartQuantityLimit, Math.floor(Number(draft) || 1)));
    setDraft(String(quantity));
    if (quantity !== item.quantity && !onUpdate(quantity)) setDraft(String(item.quantity));
  }
  return <div className="cart-quantity" role="group" aria-label={'Số lượng ' + item.name}>
    <button type="button" aria-label={'Giảm số lượng ' + item.name} disabled={item.quantity <= 1} onClick={() => onUpdate(item.quantity - 1)}>−</button>
    <input aria-label={'Số lượng ' + item.name} type="number" inputMode="numeric" min="1" max={cartQuantityLimit} step="1" value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={commit} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); commit(); } }} />
    <button type="button" aria-label={'Tăng số lượng ' + item.name} disabled={item.quantity >= cartQuantityLimit} onClick={() => onUpdate(item.quantity + 1)}>+</button>
  </div>;
}

function CartItem({ item, cart, onError }) {
  const product = getProductDetail(item.slug, item.product);
  const category = item.categorySlug || product?.categorySlug;
  const link = paths.products + '/' + encodeURIComponent(item.slug);
  function update(quantity) {
    try { cart.updateQuantity(item.key, quantity); return true; }
    catch (error) { onError(error.message); return false; }
  }
  function remove() {
    try { cart.removeItem(item.key); }
    catch (error) { onError(error.message); }
  }
  return <li className="cart-item">
    <div className="cart-product">
      <Link className="cart-product-image" to={link} state={{ product: item.product || product }} aria-label={'Xem ' + item.name}><StoreIcon name={icons[category] || 'products'} size={46} /></Link>
      <div className="cart-product-info"><Link className="cart-product-name" to={link} state={{ product: item.product || product }}>{item.name}</Link><p>{[item.variant, item.color].filter(Boolean).join(' · ')}</p><p className="cart-stock">{(product?.stock > 0 || product?.inStock) ? 'Còn hàng' : 'Sản phẩm đã chọn'}</p></div>
    </div>
    <div className="cart-unit-price"><span className="cart-mobile-label">Đơn giá</span><span>{money(item.price)}</span></div>
    <div className="cart-item-quantity"><span className="cart-mobile-label">Số lượng</span><CartQuantity item={item} onUpdate={update} /></div>
    <div className="cart-line-total"><div><span className="cart-mobile-label">Thành tiền</span><strong>{money(item.price * item.quantity)}</strong></div><button type="button" className="cart-remove" aria-label={'Xóa ' + item.name} onClick={remove}>Xóa</button></div>
  </li>;
}

function CartContent({ cart, session }) {
  const owner = session?.user?.email || session?.user?.fullName;
  const couponKey = owner ? 'techstore.cart-coupon:' + owner : null;
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try { return couponKey && sessionStorage.getItem(couponKey) === demoCoupon ? demoCoupon : ''; }
    catch { return ''; }
  });
  const [couponInput, setCouponInput] = useState(appliedCoupon);
  const [couponError, setCouponError] = useState('');
  const [error, setError] = useState('');
  const totals = getCartTotals(cart.items, appliedCoupon);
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

  return <>
    <header className="cart-heading"><h1 id="cart-title">Giỏ hàng của bạn</h1><p>{totals.count} sản phẩm trong giỏ · Kiểm tra lựa chọn trước khi thanh toán</p></header>
    {error && <p className="cart-error" role="alert">{error}</p>}
    {hasItems ? <>
      <div className="cart-layout">
        <section className="cart-products" aria-label="Sản phẩm trong giỏ hàng">
          <div className="cart-list-header" aria-hidden="true"><span>SẢN PHẨM</span><span>ĐƠN GIÁ</span><span>SỐ LƯỢNG</span><span>THÀNH TIỀN</span></div>
          <ul className="cart-items">{cart.items.map((item) => <CartItem key={item.key} item={item} cart={cart} onError={setError} />)}</ul>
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
  const cart = usePreviewCart();
  const session = useAuthSession();
  useEffect(() => { document.title = 'Giỏ hàng | TECHSTORE'; return () => { document.title = 'TECHSTORE'; }; }, []);
  return <div className="store-container cart-page"><nav className="breadcrumb" aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Giỏ hàng</span></nav><CartContent key={session?.user?.email || session?.user?.fullName || 'guest'} cart={cart} session={session} /></div>;
}
