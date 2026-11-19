import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import StoreIcon from '../StoreIcon.jsx';

export default function SearchForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const query = location.pathname === paths.products ? searchParams.get('keyword') ?? searchParams.get('q') ?? '' : '';

  function handleSubmit(event) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim();
    const params = location.pathname === paths.products ? new URLSearchParams(searchParams) : new URLSearchParams();
    params.delete('q');
    params.delete('page');
    if (query) params.set('keyword', query);
    else params.delete('keyword');
    const search = params.size ? `?${params}` : '';
    navigate(`${paths.products}${search}`);
  }

  return (
    <form className="search-form" role="search" action={paths.products} onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="store-search">Tìm kiếm sản phẩm</label>
      <input
        key={`${location.pathname}${location.search}`}
        id="store-search"
        name="q"
        type="search"
        placeholder="Tìm laptop, tai nghe, phụ kiện..."
        defaultValue={query}
        maxLength={120}
        enterKeyHint="search"
      />
      <button className="search-submit" type="submit" aria-label="Tìm kiếm">
        <StoreIcon name="search" size={18} />
      </button>
    </form>
  );
}
