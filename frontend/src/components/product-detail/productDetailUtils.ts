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
