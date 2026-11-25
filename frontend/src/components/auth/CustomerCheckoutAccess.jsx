import { Link } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import { useAuthSession } from '../../services/authSession.js';
import { adminOrderMessage, isAdminSession } from '../../services/orderingPermissions.js';

export default function CustomerCheckoutAccess({ children }) {
  const session = useAuthSession();
  if (!isAdminSession(session)) return children;

  return <section className="checkout-access mx-auto w-full max-w-[720px] px-5 py-16" aria-labelledby="checkout-access-title">
    <h1 id="checkout-access-title" className="text-2xl font-semibold">Không có quyền đặt hàng</h1>
    <p role="alert" className="mt-4 text-[color:var(--color-muted)]">{adminOrderMessage}</p>
    <div className="mt-6 flex flex-wrap gap-5">
      <Link to={paths.admin} className="font-semibold text-[color:var(--color-brand)] underline">Về trang quản trị</Link>
      <Link to={paths.products} className="underline">Xem sản phẩm</Link>
    </div>
  </section>;
}
