import { useNavigate } from 'react-router-dom';
import { paths } from '../config/storefront.js';
import { useAuthSession } from './authSession.js';
import { addToCart } from './cartApi.js';

export function useAddToCart() {
  const session = useAuthSession();
  const navigate = useNavigate();
  return async (productId, quantity = 1) => {
    if (!session) {
      navigate(paths.login);
      return { ok: false, requireLogin: true };
    }
    await addToCart(session.token, productId, quantity);
    return { ok: true };
  };
}