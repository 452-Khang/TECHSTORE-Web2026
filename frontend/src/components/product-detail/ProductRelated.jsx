import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../products/ProductCard.jsx';
import StoreIcon from '../StoreIcon.jsx';
import { ProductService } from '../../services/ProductService.js';
import { paths } from '../../config/storefront.js';

export default function ProductRelated({ categoryId, productId }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    setItems([]);
    if (!categoryId) return;
    const controller = new AbortController();
    const options = { signal: controller.signal, brands: [] };
    ProductService.search('', categoryId, '', '', 'newest', 1, options)
      .then((result) => {
        if (!controller.signal.aborted) {
          setItems(result.items.filter((item) => String(item.id) !== String(productId)).slice(0, 4));
        }
      }).catch(() => { /* Related products are optional; purchasing remains available. */ });
    return () => controller.abort();
  }, [categoryId, productId]);

  if (!items.length) return null;
  return <section className="detail-section pd-related" aria-labelledby="pd-related-title">
    <div className="pd-related-heading">
      <h2 id="pd-related-title">Có thể bạn cũng thích</h2>
      <Link to={`${paths.products}?${new URLSearchParams({ categoryId })}`}>Xem cùng danh mục <StoreIcon name="arrow" size={14} /></Link>
    </div>
    <ul className="product-grid pd-related-grid">
      {items.map((item) => <li key={item.id}><ProductCard product={item} /></li>)}
    </ul>
  </section>;
}
