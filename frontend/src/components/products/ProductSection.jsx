import { Link } from 'react-router-dom';
import ProductCard from './ProductCard.jsx';

export default function ProductSection({ id, title, description, products, viewAllTo, actionLabel }) {
  return (
    <section className="home-products" aria-labelledby={`${id}-title`}>
      <div className="section-heading flex items-center justify-between">
        <div><h2 id={`${id}-title`} className={`section-title${description ? '' : ' section-title-marked'}`}>{title}</h2>
          {description && <p className="section-description">{description}</p>}
        </div>
        {viewAllTo && (
          <Link className="view-all" to={viewAllTo} aria-label={`Xem tất cả ${title.toLocaleLowerCase('vi-VN')}`}>
            Xem tất cả <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      <ul className="product-grid home-product-grid">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} actionLabel={actionLabel} />
          </li>
        ))}
      </ul>
    </section>
  );
}
