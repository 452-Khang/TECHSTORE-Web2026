import { useState } from 'react';
import ImagePlaceholder from '../ImagePlaceholder.jsx';

export default function CartProductImage({ src, name }) {
  const [failed, setFailed] = useState(false);
  return <div className="cart-product-image">{src && !failed
    ? <img src={src} alt={name} width="72" height="84" loading="lazy" onError={() => setFailed(true)} />
    : <ImagePlaceholder label="Chưa có ảnh" />}</div>;
}
