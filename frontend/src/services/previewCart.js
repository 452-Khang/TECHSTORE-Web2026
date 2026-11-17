import { useMemo, useSyncExternalStore } from 'react';
import { useAuthSession } from './authSession.js';

const listeners = new Set();
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function notify() { listeners.forEach((listener) => listener()); }

// Giỏ hàng giao diện; tách theo tài khoản và không gửi yêu cầu đặt hàng.
export function usePreviewCart() {
  const session = useAuthSession();
  const owner = session?.user?.email || session?.user?.fullName;
  const key = owner ? 'techstore.cart-preview:' + owner : null;
  const stored = useSyncExternalStore(subscribe, () => {
    try { return key ? sessionStorage.getItem(key) || '[]' : '[]'; }
    catch { return '[]'; }
  }, () => '[]');
  const items = useMemo(() => {
    try {
      const data = JSON.parse(stored);
      return Array.isArray(data) ? data.filter((item) => item && typeof item.key === 'string'
        && typeof item.name === 'string' && Number.isFinite(item.price) && item.price >= 0
        && Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 99) : [];
    } catch { return []; }
  }, [stored]);

  function addItem(product, variant, color, quantity) {
    if (!key) throw new Error('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
    const itemKey = JSON.stringify([product.slug, variant.label, color]);
    const existing = items.find((item) => item.key === itemKey);
    const nextQuantity = (existing?.quantity || 0) + quantity;
    if (nextQuantity > 99) throw new Error('Mỗi lựa chọn có thể thêm tối đa 99 sản phẩm.');
    const entry = { key: itemKey, name: product.name, slug: product.slug,
      variant: variant.label, color, price: variant.price, quantity: nextQuantity,
      categorySlug: product.categorySlug, product: { ...product } };
    const next = existing ? items.map((item) => item.key === itemKey ? entry : item) : [...items, entry];
    try { sessionStorage.setItem(key, JSON.stringify(next)); }
    catch { throw new Error('Chưa thể lưu giỏ hàng. Vui lòng cho phép lưu dữ liệu trang web và thử lại.'); }
    notify();
  }
  function updateQuantity(itemKey, quantity) {
    if (!key) throw new Error('Vui lòng đăng nhập để cập nhật giỏ hàng.');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new Error('Số lượng phải từ 1 đến 99.');
    const next = items.map((item) => item.key === itemKey ? { ...item, quantity } : item);
    try { sessionStorage.setItem(key, JSON.stringify(next)); }
    catch { throw new Error('Chưa thể cập nhật giỏ hàng. Vui lòng thử lại.'); }
    notify();
  }
  function removeItem(itemKey) {
    if (!key) return;
    try { sessionStorage.setItem(key, JSON.stringify(items.filter((item) => item.key !== itemKey))); }
    catch { throw new Error('Chưa thể cập nhật giỏ hàng. Vui lòng thử lại.'); }
    notify();
  }
  return { items, count: items.reduce((total, item) => total + item.quantity, 0), addItem, updateQuantity, removeItem };
}
