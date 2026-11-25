import { useState } from 'react';
import { paymentMethodLabel } from '../../services/checkoutApi.js';

export const PAYMENT_METHODS = [
  { id: 'COD', description: 'Thanh toán cho nhân viên giao hàng khi nhận sản phẩm.', icon: 'cash', group: 'offline' },
  { id: 'MOMO', description: 'Thanh toán bằng ví MoMo trên cổng Sandbox.', icon: 'wallet', group: 'online' },
  { id: 'VNPAY', description: 'Chọn quét QR hoặc các phương thức được bật tại cổng VNPAY.', icon: 'qr', group: 'online' },
  { id: 'bank-transfer', label: 'Chuyển khoản ngân hàng', icon: 'bank', group: 'online', disabled: true },
  { id: 'zalopay', label: 'ZaloPay', icon: 'wallet', group: 'online', disabled: true },
  { id: 'atm', label: 'Thẻ ATM nội địa / Internet Banking', icon: 'bank', group: 'online', disabled: true },
  { id: 'card', label: 'Thẻ Visa / Mastercard', icon: 'card', group: 'online', disabled: true },
];

export function CheckoutIcon({ name, size = 20 }) {
  const shapes = {
    cash: <><rect x="2" y="5" width="20" height="14" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M5 9h1m12 6h1" /></>,
    qr: <><path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h4v4h-6v-2m6-6v2" /></>,
    wallet: <><rect x="2" y="5" width="20" height="15" rx="2" /><path d="M2 8V5l15-3v3m5 6h-7v5h7m-4-2.5h.1" /></>,
    bank: <><path d="m2 8 10-6 10 6H2ZM4 11v7m5-7v7m6-7v7m5-7v7M2 22h20M3 19h18" /></>,
    card: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M2 9h20M6 15h4" /></>,
    error: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6m0 4h.01" /></>,
  };
  return <svg className={`
co-icon
  override:[.co-page_&]:shrink-[0] override:[.co-page_.checkout-field-error_&]:mt-[2px] override:[.co-page_.co-payment-option_>_&]:mt-[1px]
  override:[.co-page_.co-payment-option_>_&]:text-[color:var(--co-muted)] override:[.co-page_.co-online-list_&]:h-[20px] override:[.co-page_.co-online-list_&]:w-[20px]
  override:[.co-page_.co-payment-option.is-disabled_&]:text-[color:var(--co-disabled)]
`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name] ?? shapes.card}</svg>;
}

export default function CheckoutPaymentMethods({ pending, selected, onChange, unavailableReasons }) {
  const [showMore, setShowMore] = useState(false);
  function option(method) {
    const reason = method.disabled ? 'Chưa khả dụng.' : unavailableReasons[method.id];
    const unavailable = Boolean(reason);
    return <label key={method.id} className={(`co-payment-option${unavailable ? ' is-disabled' : ''}${selected === method.id ? ' is-selected' : ''}` || '') + " override:[.co-page_&]:flex override:[.co-page_&]:min-w-0 override:[.co-page_&]:items-start override:[.co-page_&]:[cursor:pointer] override:[.co-page_&]:[padding:16px] override:[.co-page_&]:[border-radius:10px] override:[.co-page_&]:[border:1px_solid_var(--co-border)] override:[.co-page_&]:[gap:12px] override:[.co-page_&]:[background:var(--co-card)] override:[.co-page_&.is-selected]:[border:1.5px_solid_var(--co-brand)] override:[.co-page_&.is-selected]:[background:var(--co-card)] override:[.co-page_&_>_input]:mt-[3px] override:[.co-page_&_>_input]:h-[18px] override:[.co-page_&_>_input]:w-[18px] override:[.co-page_&_>_input]:flex-[0_0_18px] override:[.co-page_&_>_input]:[accent-color:var(--co-brand)] override:[.co-page_.co-online-list_&]:[padding:12px] override:[.co-page_.co-online-list_&]:[gap:8px] override:[.co-page_&.is-disabled]:[cursor:not-allowed] override:[.co-page_&.is-disabled]:text-[color:var(--co-disabled)] override:[.co-page_&.is-disabled]:[border-color:var(--co-unavailable-border)] override:[.co-page_&.is-disabled]:[background:var(--co-unavailable)] override:[.co-page_.co-payment-option&:where(.is-disabled)_input]:[cursor:not-allowed] override:[.co-page_.co-payment-option&:where(.is-disabled)_strong]:text-[color:var(--co-disabled)]"}>
      <input type="radio" name="paymentMethod" value={method.id} disabled={pending || unavailable}
        checked={selected === method.id} onChange={() => onChange(method.id)} />
      <CheckoutIcon name={method.icon} size={24} />
      <span className={`
co-payment-copy
  override:[.co-page_&]:grid override:[.co-page_&]:min-w-0 override:[.co-page_&]:[gap:6px] override:[.co-page_&_>_strong]:text-[length:13px]
  override:[.co-page_&_>_strong]:text-[color:var(--co-ink)] override:[.co-page_&_>_strong]:[line-height:22px] override:[.co-page_&_>_strong]:[font-weight:600]
  override:[.co-page_&_>_strong]:[overflow-wrap:anywhere] override:[.co-page_&_>_span]:text-[length:12px] override:[.co-page_&_>_span]:text-[color:var(--co-muted)]
  override:[.co-page_&_>_span]:[line-height:20px] override:[.co-page_.co-payment-option.is-disabled_&_>_span:not(.co-coming-soon)]:text-[color:var(--co-disabled)]
`}><strong>{paymentMethodLabel[method.id] ?? method.label}</strong><span>{reason || method.description}</span>
      </span>
    </label>;
  }
  return <section className={`
co-card co-payment-card
  override:[.co-page_&]:min-w-0 override:[.co-page_&]:[padding:24px] override:[.co-page_&]:[border-radius:12px] override:[.co-page_&]:[border:1px_solid_var(--co-border)]
  override:[.co-page_&]:[background:var(--co-card)] override:max-767:[.co-page_&]:[padding:20px_16px_20px_16px]
`} aria-labelledby="co-payment-title">
    <h2 className={`
co-card-title
  override:[.co-page_&]:mb-[24px] override:[.co-page_&]:flex override:[.co-page_&]:items-center override:[.co-page_&]:text-[length:18px]
  override:[.co-page_&]:text-[color:var(--co-ink)] override:[.co-page_&]:[line-height:28px] override:[.co-page_&]:[font-weight:650] override:[.co-page_&]:[gap:12px]
`} id="co-payment-title"><span className={`
co-step
  override:[.co-page_&]:grid override:[.co-page_&]:h-[28px] override:[.co-page_&]:w-[28px] override:[.co-page_&]:shrink-[0] override:[.co-page_&]:place-items-center
  override:[.co-page_&]:text-[length:13px] override:[.co-page_&]:text-[color:var(--co-ink)] override:[.co-page_&]:[line-height:20px] override:[.co-page_&]:[font-weight:600]
  override:[.co-page_&]:[border-radius:50%] override:[.co-page_&]:[background:var(--co-surface)]
`} aria-hidden="true">2</span>Phương thức thanh toán</h2>
    <fieldset className="co-payment-methods override:[.co-page_&]:grid override:[.co-page_&]:gap-[12px] override:[.co-page_&]:min-w-0 override:[.co-page_&]:[padding:0] override:[.co-page_&]:[margin:0px] override:[.co-page_&]:[border:0_none_currentColor]" disabled={pending}>
      <legend className={`
co-sr-only
  override:[.co-page_&]:absolute override:[.co-page_&]:h-[1px] override:[.co-page_&]:w-[1px] override:[.co-page_&]:[overflow:hidden] override:[.co-page_&]:whitespace-nowrap
  override:[.co-page_&]:[clip-path:inset(50%)] override:[.co-page_&]:[clip:rect(0,_0,_0,_0)] override:[.co-page_&]:[padding:0]
`}>Chọn phương thức thanh toán</legend>
      {PAYMENT_METHODS.filter(method => method.group === 'offline').map(option)}
      <button type="button" className="co-add-payment-method mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[color:var(--co-border)] px-4 py-2 text-sm font-semibold text-[color:var(--co-brand)] hover:bg-[color:var(--co-surface)] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={pending} aria-expanded={showMore} aria-controls="co-more-payment-methods"
        onClick={() => setShowMore(value => !value)}>
        <span aria-hidden="true">{showMore ? '−' : '+'}</span>{showMore ? 'Thu gọn phương thức' : 'Thêm phương thức'}
      </button>
      <div id="co-more-payment-methods" hidden={!showMore}>
      <p className={`
co-payment-group-label
  override:[.co-page_&]:mt-[24px] override:[.co-page_&]:mb-[12px] override:[.co-page_&]:text-[length:11px] override:[.co-page_&]:text-[color:var(--co-muted)]
  override:[.co-page_&]:[line-height:20px] override:[.co-page_&]:[font-weight:600] override:[.co-page_&]:[--tw-tracking:.6px] override:[.co-page_&]:tracking-[.6px]
  override:[.co-page_&]:[text-transform:uppercase]
`}>Thanh toán online</p>
      <div className={`
co-online-list
  override:[.co-page_&]:grid override:[.co-page_&]:grid-cols-[repeat(2,_minmax(0,_1fr))] override:[.co-page_&]:[gap:12px]
  override:max-767:[.co-page_&]:grid-cols-[minmax(0,_1fr)]
`}>{PAYMENT_METHODS.filter(method => method.group === 'online').map(option)}</div>
      </div>
    </fieldset>
  </section>;
}
