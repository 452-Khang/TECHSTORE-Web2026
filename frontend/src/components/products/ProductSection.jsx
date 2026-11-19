import { Link } from 'react-router-dom';
import ProductCard from './ProductCard.jsx';

export default function ProductSection({ id, title, description, products, viewAllTo, actionLabel, maxRows }) {
  const rowLimit = maxRows === 1 || maxRows === 2 ? maxRows : null;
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
      {products.length ? <ul className={`product-grid home-product-grid${rowLimit ? ` home-product-grid-rows-${rowLimit}` : ''}`}>
        {(rowLimit ? products.slice(0, rowLimit * 4) : products).map((product) => (
          <li key={product.id}>
            <ProductCard product={product} actionLabel={actionLabel} />
          </li>
        ))}
      </ul> : <p className="section-description mt-4" role="status">Chưa có sản phẩm trong danh mục này.</p>}
    </section>
  );
}
