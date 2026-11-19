import StoreIcon from '../StoreIcon.jsx';
import type { PurchaseAction } from './productDetailTypes.js';

type Props = {
  outOfStock: boolean;
  pendingAction: PurchaseAction | null;
  added: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
};

export default function ProductPurchaseActions({ outOfStock, pendingAction, added, onAddToCart, onBuyNow }: Props) {
  const disabled = outOfStock || pendingAction !== null;
  return <div className="detail-actions" aria-busy={pendingAction !== null}>
    <button type="button" className="detail-add-button" disabled={disabled} onClick={onAddToCart}>
      <StoreIcon name={added ? 'check' : 'cart'} size={20} />
      <span>{pendingAction === 'add' ? 'Đang thêm…' : added ? 'Đã thêm' : 'Thêm vào giỏ hàng'}</span>
    </button>
    <button type="button" className="detail-buy-button primary-button" disabled={disabled} onClick={onBuyNow}>
      {pendingAction === 'buy' ? 'Đang xử lý…' : 'Mua ngay'}
    </button>
  </div>;
}
