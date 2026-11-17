export const cartQuantityLimit = 99;
export const demoCoupon = 'TECH100';

export function getCartTotals(items, couponCode = '') {
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = couponCode === demoCoupon ? Math.min(subtotal, 100000) : 0;
  return { count, subtotal, discount, shipping: 0, total: subtotal - discount };
}
