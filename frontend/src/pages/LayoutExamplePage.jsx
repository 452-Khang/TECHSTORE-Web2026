import { Link } from 'react-router-dom';
import ProductSection from '../components/products/ProductSection.jsx';
import { paths } from '../config/storefront.js';
import { homeCategoryPath } from '../data/homeCatalog.js';
import { mockProducts } from '../data/mockProducts.js';

export default function LayoutExamplePage() {
  return (
    <div className="store-container integration-page">
      <nav className="breadcrumb" aria-label="Đường dẫn"><Link to={paths.home}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Trang mẫu layout</span></nav>
      <header className="catalog-heading">
        <h1>Trang mẫu layout</h1>
        <p>Trang dùng StoreLayout, ProductSection và ProductCard với dữ liệu mẫu.</p>
      </header>
      <nav className="mt-6 flex flex-wrap gap-3" aria-label="Các trang dùng layout">
        <Link className="logout-button" to={paths.home}>Trang chủ</Link>
        <Link className="logout-button" to={homeCategoryPath('tat-ca')}>Sản phẩm theo danh mục</Link>
        <Link className="logout-button" to={paths.products}>Danh sách sản phẩm</Link>
        <Link className="logout-button" to={paths.login}>Đăng nhập</Link>
        <Link className="logout-button" to={paths.register}>Đăng ký</Link>
      </nav>
      <ProductSection id="layout-example" title="SẢN PHẨM MẪU" products={mockProducts.slice(0, 4)} viewAllTo={homeCategoryPath('laptop')} />
    </div>
  );
}
