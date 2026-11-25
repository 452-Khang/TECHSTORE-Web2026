import { useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { paths } from '../config/storefront.js';
import { useAuthSession } from './authSession.js';
import { addToCart } from './cartApi.js';
import { adminOrderMessage, isAdminSession } from './orderingPermissions.js';

export function useAddToCart() {
  const session = useAuthSession();
  const navigate = useNavigate();
  const location = useLocation();
  const pending = useRef(false);
  return async (productId, quantity = 1) => {
    if (!session) {
      navigate(paths.login, { state: { returnTo: location.pathname } });
      return { ok: false, requireLogin: true };
    }
    if (isAdminSession(session)) throw new Error(adminOrderMessage);
    if (pending.current) return { ok: false, busy: true };
    pending.current = true;
    try {
      await addToCart(session.token, productId, quantity);
      return { ok: true };
    } catch (error) {
      if (error.status === 401) {
        navigate(paths.login, { state: { returnTo: location.pathname } });
        return { ok: false, requireLogin: true };
      }
      throw error;
    } finally { pending.current = false; }
  };
}
