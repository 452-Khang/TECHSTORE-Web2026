import { useState } from 'react';

export const PAYMENT_METHODS = [
  { id: 'COD', label: 'Thanh toán khi nhận hàng (COD)', description: 'Thanh toán cho nhân viên giao hàng khi nhận sản phẩm.', icon: 'cash', group: 'offline', status: 'available' },
  { id: 'bank-transfer', label: 'Chuyển khoản ngân hàng', description: 'Quét mã QR', icon: 'bank', group: 'online', status: 'coming_soon' },
  { id: 'momo', label: 'Ví MoMo', description: '', icon: 'wallet', group: 'online', status: 'coming_soon' },
  { id: 'zalopay', label: 'ZaloPay', description: '', icon: 'wallet', group: 'online', status: 'coming_soon' },
  { id: 'vnpay', label: 'VNPAY-QR', description: '', icon: 'qr', group: 'online', status: 'coming_soon' },
  { id: 'atm', label: 'Thẻ ATM nội địa / Internet Banking', description: '', icon: 'bank', group: 'online', status: 'coming_soon' },
  { id: 'card', label: 'Thẻ Visa / Mastercard', description: '', icon: 'card', group: 'online', status: 'coming_soon' },
];

export function CheckoutIcon({ name, size = 20 }) {
  const shapes = {
    cash: <><rect x="2" y="5" width="20" height="14" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M5 9h1m12 6h1" /></>,
    wallet: <><path d="M20 8V5a2 2 0 0 0-2-2L4 6a2 2 0 0 0-2 2v12h19V8H4" /><path d="M21 12h-6v4h6m-3-2h.01" /></>,
    qr: <><path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h4v4h-6v-2m6-6v2" /></>,
    bank: <><path d="m2 8 10-6 10 6H2ZM4 11v7m5-7v7m6-7v7m5-7v7M2 22h20M3 19h18" /></>,
    card: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M2 9h20M6 15h4" /></>,
    error: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6m0 4h.01" /></>,
  };
  return <svg className="co-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name] ?? shapes.card}</svg>;
}

export default function CheckoutPaymentMethods({ pending }) {
  const [selected, setSelected] = useState('COD');
  function option(method) {
    const unavailable = method.status !== 'available';
    return <label key={method.id} className={`co-payment-option${unavailable ? ' is-disabled' : ''}${selected === method.id ? ' is-selected' : ''}`}>
      <input type="radio" name="paymentMethod" value={method.id} disabled={pending || unavailable}
        checked={selected === method.id} onChange={() => setSelected(method.id)} />
      <CheckoutIcon name={method.icon} size={24} />
      <span className="co-payment-copy"><strong>{method.label}</strong>{method.description && <span>{method.description}</span>}
        {unavailable && <span className="co-coming-soon">Đang phát triển</span>}
      </span>
    </label>;
  }
  return <section className="co-card co-payment-card" aria-labelledby="co-payment-title">
    <h2 className="co-card-title" id="co-payment-title"><span className="co-step" aria-hidden="true">2</span>Phương thức thanh toán</h2>
    <fieldset className="co-payment-methods" disabled={pending}>
      <legend className="co-sr-only">Chọn phương thức thanh toán</legend>
      {PAYMENT_METHODS.filter(method => method.group === 'offline').map(option)}
      <p className="co-payment-group-label">Thanh toán online</p>
      <div className="co-online-list">{PAYMENT_METHODS.filter(method => method.group === 'online').map(option)}</div>
      <p className="co-payment-note">Các phương thức thanh toán online đang được phát triển và sẽ sớm ra mắt. Hiện tại vui lòng chọn Thanh toán khi nhận hàng (COD).</p>
    </fieldset>
  </section>;
}
