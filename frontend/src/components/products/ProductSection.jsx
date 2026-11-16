import { Link } from 'react-router-dom';
import ProductCard from './ProductCard.jsx';

export default function ProductSection({ id, title, products, viewAllTo }) {
  return (
    <section className="home-products" aria-labelledby={`${id}-title`}>
      <div className="section-heading flex items-center justify-between">
        <h2 id={`${id}-title`} className="section-title">{title}</h2>
        {viewAllTo && (
          <Link className="view-all" to={viewAllTo} aria-label={`Xem tất cả ${title.toLocaleLowerCase('vi-VN')}`}>
            Xem tất cả <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      <ul className="product-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
