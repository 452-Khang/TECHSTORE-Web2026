import StoreIcon from '../StoreIcon.jsx';
import { paymentGatewayLabel } from '../../services/checkoutApi.js';
import { money } from '../../services/cartPresentation.js';
import '../../styles/order-payment.css';

export default function OrderPaymentPanel({ order, payment }) {
  const gateway = paymentGatewayLabel[order.paymentMethod];
  if (!gateway) return null;
  const state = order.paymentStatus;
  const copy = {
    paid: ['Đã thanh toán', `Đã xác nhận thanh toán ${money(order.totalAmount)} qua ${gateway}. Bạn không cần thanh toán lại.`],
    pending: ['Đang chờ xác nhận thanh toán', `Đang kiểm tra kết quả giao dịch ${gateway}. Trạng thái sẽ được cập nhật khi có xác nhận.`],
    failed: ['Thanh toán chưa thành công', 'Giao dịch trước đã được xác nhận không thành công. Bạn có thể thử lại với đơn hàng này.'],
    unpaid: ['Đơn hàng đang chờ thanh toán', `Tiếp tục đến ${gateway} để thanh toán ${money(order.totalAmount)} cho đơn hàng.`],
  };
  const [title, description] = copy[state];
  const canPay = order.status === 'pending' && state !== 'paid' && !(state === 'pending' && payment.returned);
  return <section className={`order-payment-panel is-${state}`} data-payment-state={state} aria-labelledby="order-payment-title">
    <div className="order-payment-topline"><span className="order-payment-provider">{gateway}</span><span className="order-payment-sandbox">Môi trường thử nghiệm</span></div>
    <div className="order-payment-message" role="status"><span className="order-payment-icon"><StoreIcon name={state === 'paid' ? 'check' : state === 'failed' ? 'close' : 'payment'} size={24} /></span>
      <div><h2 id="order-payment-title">{title}</h2><p>{description}</p></div></div>
    {payment.watchMessage && <p className="order-payment-watch" role="status">{payment.watchMessage}</p>}
    {payment.polling && !payment.watchMessage && <p className="order-payment-watch">Tự động cập nhật trạng thái trong tối đa 1 phút.</p>}
    <div className="my-order-actions order-payment-actions">
      {canPay && <button type="button" className="order-payment-button is-primary" disabled={Boolean(payment.pendingAction)} onClick={payment.pay}>
        {payment.pendingAction === 'pay' ? `Đang mở ${gateway}…` : `Tiếp tục thanh toán ${gateway}`}</button>}
      {state === 'pending' && <button type="button" className="order-payment-button order-payment-refresh" disabled={Boolean(payment.pendingAction)} onClick={payment.refresh}>
        {payment.pendingAction === 'refresh' ? 'Đang kiểm tra…' : 'Kiểm tra trạng thái thanh toán'}</button>}
    </div>
  </section>;
}
