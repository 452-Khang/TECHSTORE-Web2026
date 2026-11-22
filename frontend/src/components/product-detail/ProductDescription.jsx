import { useMemo } from 'react';
import { productDescriptionText, sanitizeProductDescription } from './productDetailUtils.js';

export default function ProductDescription({ description }) {
  const content = useMemo(() => {
    const rawDescription = description ?? '';
    return {
      html: sanitizeProductDescription(rawDescription),
      text: productDescriptionText(rawDescription),
    };
  }, [description]);

  if (!content.text) return null;

  return (
    <section className="detail-section" aria-labelledby="detail-description-title">
      <h2 id="detail-description-title">Mô tả sản phẩm</h2>
      <div className="detail-description" dangerouslySetInnerHTML={{ __html: content.html }} />
    </section>
  );
}
