import { Link } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import '../../styles/order-payment.css';

export default function OrderItemReviewLink({ item }) {
  return <Link className="order-payment-button override:w-auto" to={`${paths.products}/${encodeURIComponent(item.productSlug)}?review=1`}
    aria-label={`Đánh giá ${item.productTitle}`}>Đánh giá</Link>;
}
