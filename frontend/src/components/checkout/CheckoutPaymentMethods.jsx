import { useEffect, useState } from 'react';

export const PAYMENT_METHODS = [
  { id: 'COD', label: 'Thanh toán khi nhận hàng (COD)', description: 'Thanh toán cho nhân viên giao hàng khi nhận sản phẩm.', icon: 'cash', group: 'offline', status: 'available' },
  { id: 'MOMO', label: 'Ví MoMo', description: 'Thanh toán bằng Ví MoMo.', icon: 'wallet', group: 'online', status: 'available' },
  { id: 'VNPAY', label: 'VNPAY-QR', description: 'Thanh toán bằng mã QR VNPAY.', icon: 'qr', group: 'online', status: 'available' },
  { id: 'bank-transfer', label: 'Chuyển khoản ngân hàng', description: 'Quét mã QR', icon: 'bank', group: 'online', status: 'coming_soon' },
  { id: 'zalopay', label: 'ZaloPay', description: '', icon: 'wallet', group: 'online', status: 'coming_soon' },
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
  return <svg className={`
co-icon
  override:[.co-page_&]:shrink-[0] override:[.co-page_.checkout-field-error_&]:mt-[2px] override:[.co-page_.co-payment-option_>_&]:mt-[1px]
  override:[.co-page_.co-payment-option_>_&]:text-[color:var(--co-muted)] override:[.co-page_.co-online-list_&]:h-[20px] override:[.co-page_.co-online-list_&]:w-[20px]
  override:[.co-page_.co-payment-option.is-disabled_&]:text-[color:var(--co-disabled)]
`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name] ?? shapes.card}</svg>;
}

export default function CheckoutPaymentMethods({ pending, value = 'COD', onChange }) {
  const [selected, setSelected] = useState(value);
  const [showMore, setShowMore] = useState(false);
  useEffect(() => setSelected(value), [value]);
  function chooseMethod(method) {
    setSelected(method.id);
    onChange?.(method.id);
  }
  function option(method) {
    const unavailable = method.status !== 'available';
    return <label key={method.id} className={(`co-payment-option${unavailable ? ' is-disabled' : ''}${selected === method.id ? ' is-selected' : ''}` || '') + " override:[.co-page_&]:flex override:[.co-page_&]:min-w-0 override:[.co-page_&]:items-start override:[.co-page_&]:[cursor:pointer] override:[.co-page_&]:[padding:16px] override:[.co-page_&]:[border-radius:10px] override:[.co-page_&]:[border:1px_solid_var(--co-border)] override:[.co-page_&]:[gap:12px] override:[.co-page_&]:[background:var(--co-card)] override:[.co-page_&.is-selected]:[border:1.5px_solid_var(--co-brand)] override:[.co-page_&.is-selected]:[background:var(--co-card)] override:[.co-page_&_>_input]:mt-[3px] override:[.co-page_&_>_input]:h-[18px] override:[.co-page_&_>_input]:w-[18px] override:[.co-page_&_>_input]:flex-[0_0_18px] override:[.co-page_&_>_input]:[accent-color:var(--co-brand)] override:[.co-page_.co-online-list_&]:[padding:12px] override:[.co-page_.co-online-list_&]:[gap:8px] override:[.co-page_&.is-disabled]:[cursor:not-allowed] override:[.co-page_&.is-disabled]:text-[color:var(--co-disabled)] override:[.co-page_&.is-disabled]:[border-color:var(--co-unavailable-border)] override:[.co-page_&.is-disabled]:[background:var(--co-unavailable)] override:[.co-page_.co-payment-option&:where(.is-disabled)_input]:[cursor:not-allowed] override:[.co-page_.co-payment-option&:where(.is-disabled)_strong]:text-[color:var(--co-disabled)]"}>
      <input type="radio" name="paymentMethod" value={method.id} disabled={pending || unavailable}
        checked={selected === method.id} onChange={() => chooseMethod(method)} />
      <CheckoutIcon name={method.icon} size={24} />
      <span className={`
co-payment-copy
  override:[.co-page_&]:grid override:[.co-page_&]:min-w-0 override:[.co-page_&]:[gap:6px] override:[.co-page_&_>_strong]:text-[length:13px]
  override:[.co-page_&_>_strong]:text-[color:var(--co-ink)] override:[.co-page_&_>_strong]:[line-height:22px] override:[.co-page_&_>_strong]:[font-weight:600]
  override:[.co-page_&_>_strong]:[overflow-wrap:anywhere] override:[.co-page_&_>_span]:text-[length:12px] override:[.co-page_&_>_span]:text-[color:var(--co-muted)]
  override:[.co-page_&_>_span]:[line-height:20px] override:[.co-page_.co-payment-option.is-disabled_&_>_span:not(.co-coming-soon)]:text-[color:var(--co-disabled)]
`}><strong>{method.label}</strong>{method.description && <span>{method.description}</span>}
        {unavailable && <span className={`
co-coming-soon
  override:[.co-page_.co-payment-copy_&]:[justify-self:start] override:[.co-page_.co-payment-copy_&]:text-[length:10px]
  override:[.co-page_.co-payment-copy_&]:text-[color:var(--co-muted)] override:[.co-page_.co-payment-copy_&]:[line-height:16px]
  override:[.co-page_.co-payment-copy_&]:whitespace-nowrap override:[.co-page_.co-payment-copy_&]:[padding:2px_6px_2px_6px]
  override:[.co-page_.co-payment-copy_&]:[border-radius:6px] override:[.co-page_.co-payment-copy_&]:[border:1px_solid_var(--co-border)]
  override:[.co-page_.co-payment-copy_&]:[background:var(--co-surface)]
`}>Đang phát triển</span>}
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
    <fieldset className="co-payment-methods override:[.co-page_&]:min-w-0 override:[.co-page_&]:[padding:0] override:[.co-page_&]:[margin:0px] override:[.co-page_&]:[border:0_none_currentColor]" disabled={pending}>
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
      <p className="co-payment-note override:[.co-page_&]:mt-[16px] override:[.co-page_&]:text-[length:12px] override:[.co-page_&]:text-[color:var(--co-muted)] override:[.co-page_&]:[line-height:22px]">Chỉ chọn phương thức đang khả dụng. Các phương thức chưa phát triển sẽ được mở sớm.</p>
      </div>
    </fieldset>
  </section>;
}
