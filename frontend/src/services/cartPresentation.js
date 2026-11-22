export const money = value => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 2 }).format(value);
export function cartItemIssue(item) {
  if (!item.isAvailable || item.stock === 0) return 'Sản phẩm hết hàng hoặc đã ngừng kinh doanh.';
  if (item.quantity > item.stock) return `Chỉ còn ${item.stock} sản phẩm. Vui lòng giảm số lượng.`;
  if (item.quantity > 99) return 'Mỗi sản phẩm được mua tối đa 99 đơn vị.';
  return '';
}
