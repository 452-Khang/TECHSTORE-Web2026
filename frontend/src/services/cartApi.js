const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class CartApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'CartApiError';
    this.status = status;
  }
}

async function request(path, { method = 'GET', token, body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new CartApiError('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
  }

  const payload = await response.json().catch(() => null);
  if (response.status === 401) throw new CartApiError('Vui lòng đăng nhập để sử dụng giỏ hàng.', 401);
  if (!response.ok || payload?.success === false) {
    const firstError = payload?.errors ? Object.values(payload.errors).flat()[0] : null;
    throw new CartApiError(
      payload?.message || firstError || 'Chưa thể xử lý giỏ hàng. Vui lòng thử lại.',
      response.status,
    );
  }
  if (method !== 'GET') window.dispatchEvent(new Event('techstore:cart-changed'));
  return payload.data;
}

export const getCart = (token, signal) => request('/cart', { token, signal });
export const addToCart = (token, productId, quantity = 1) =>
  request('/cart/items', { method: 'POST', token, body: { productId, quantity } });
export const updateCartItem = (token, productId, quantity) =>
  request(`/cart/items/${productId}`, { method: 'PUT', token, body: { quantity } });
export const removeCartItem = (token, productId) =>
  request(`/cart/items/${productId}`, { method: 'DELETE', token });