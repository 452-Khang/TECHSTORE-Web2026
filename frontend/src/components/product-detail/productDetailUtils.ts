import DOMPurify from 'dompurify';

const descriptionTagsToRemove = ['img', 'picture', 'video', 'audio', 'iframe', 'object', 'embed'];

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function sanitizeProductDescription(value: string): string {
  return DOMPurify.sanitize(value, { FORBID_TAGS: descriptionTagsToRemove });
}

export function productDescriptionText(value: string): string {
  const safeHtml = sanitizeProductDescription(value);
  return new DOMParser().parseFromString(safeHtml, 'text/html').body.textContent?.trim() ?? '';
}

export function formatSpecification(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(formatSpecification).filter(Boolean).join(', ');
  if (isRecord(value)) return JSON.stringify(value) ?? '';
  return '';
}

const specificationLabels: Record<string, string> = {
  man_hinh: 'Màn hình', chip: 'Chip', cpu: 'Bộ vi xử lý', ram: 'RAM',
  bo_nho: 'Bộ nhớ', bo_nho_trong: 'Bộ nhớ trong', camera: 'Camera', pin: 'Pin',
  dung_luong_pin: 'Dung lượng pin', he_dieu_hanh: 'Hệ điều hành',
  ket_noi: 'Kết nối', bluetooth: 'Bluetooth', trong_luong: 'Trọng lượng',
  kich_thuoc: 'Kích thước', mau_sac: 'Màu sắc', bao_hanh: 'Bảo hành',
  thuong_hieu: 'Thương hiệu', xuat_xu: 'Xuất xứ', cong_suat: 'Công suất',
  tan_so: 'Tần số', chong_on: 'Chống ồn', thoi_luong_pin: 'Thời lượng pin',
  o_cung: 'Ổ cứng', card_do_hoa: 'Card đồ họa', gpu: 'GPU',
};

export function specificationLabel(key: string): string {
  const normalized = key.trim().toLocaleLowerCase('vi-VN');
  return specificationLabels[normalized] ?? key.trim().replace(/[_-]+/g, ' ')
    .replace(/(^|\s)\S/g, (letter) => letter.toLocaleUpperCase('vi-VN'));
}

export function formatDetailPrice(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency', currency: 'VND', maximumFractionDigits: 0,
  }).format(value);
}
