import { clearAuthSession } from './authSession.js';
const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class CartApiError extends Error {
  constructor(message, status = 0) { super(message); this.name = 'CartApiError'; this.status = status; }
}
export function cartChanged() { globalThis.window?.dispatchEvent(new Event('techstore:cart-changed')); }

function normalizeCart(data) {
  const invalid = () => new CartApiError('Dữ liệu giỏ hàng chưa hợp lệ. Vui lòng tải lại.');
  if (!data || !Array.isArray(data.items)) throw invalid();
  const items = data.items.map(item => {
    if (!item || !Number.isSafeInteger(item.productId) || item.productId < 1 || typeof item.productTitle !== 'string'
      || !Number.isFinite(item.unitPrice) || item.unitPrice < 0 || !Number.isSafeInteger(item.quantity) || item.quantity < 1
      || !Number.isSafeInteger(item.stock) || item.stock < 0) throw invalid();
    const imageUrl = typeof item.imageUrl === 'string' ? item.imageUrl : '';
    return { ...item, isAvailable: item.isAvailable ?? item.stock > 0,
      imageUrl: imageUrl && /^https?:\/\//i.test(apiBaseUrl) ? new URL(imageUrl, new URL(apiBaseUrl).origin).href : imageUrl };
  });
  if (new Set(items.map(item => item.productId)).size !== items.length
    || data.totalQuantity !== items.reduce((sum, item) => sum + item.quantity, 0)
    || !Number.isFinite(data.totalAmount) || Math.abs(data.totalAmount - items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)) > .005) throw invalid();
  return { items, totalQuantity: data.totalQuantity, totalAmount: data.totalAmount };
}

async function request(path, { method = 'GET', token, body, signal } = {}) {
  const requestSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000);
  let response, payload;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method, headers: { Accept: 'application/json', Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined, signal: requestSignal,
    });
    payload = await response.json().catch(error => { if (requestSignal.aborted) throw error; return null; });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new CartApiError('Không thể kết nối đến máy chủ. Vui lòng tải lại giỏ hàng trước khi thử lại.');
  }
  if (response.status === 401) { clearAuthSession(token); throw new CartApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401); }
  if (!response.ok || payload?.success === false) {
    const message = payload?.message || (payload?.errors && Object.values(payload.errors).flat().find(item => typeof item === 'string'));
    throw new CartApiError(response.status < 500 && message ? message : 'Chưa thể xử lý giỏ hàng. Vui lòng thử lại.', response.status);
  }
  const data = normalizeCart(payload?.data ?? payload);
  if (method !== 'GET') cartChanged();
  return data;
}
export const getCart = (token, signal) => request('/cart', { token, signal });
export const addToCart = (token, productId, quantity = 1) => request('/cart/items', { method: 'POST', token, body: { productId, quantity } });
export const updateCartItem = (token, productId, quantity, signal) => request(`/cart/items/${encodeURIComponent(productId)}`, { method: 'PUT', token, body: { quantity }, signal });
export const removeCartItem = (token, productId, signal) => request(`/cart/items/${encodeURIComponent(productId)}`, { method: 'DELETE', token, signal });
