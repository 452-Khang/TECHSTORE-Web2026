export function formatDiscountPercent(percent) {
  if (!Number.isFinite(percent) || percent <= 0 || percent > 100) return null;
  return percent < 1 ? '<1%' : `${Math.floor(percent + 1e-9)}%`;
}

export function discountLabel(originalPrice, price) {
  if (!Number.isFinite(originalPrice) || !Number.isFinite(price) || originalPrice <= 0 || price < 0 || price >= originalPrice) return null;
  const percent = (originalPrice - price) / originalPrice * 100;
  return formatDiscountPercent(percent);
}
