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
    <form className={`
search-form
  component:flex component:h-[42px] component:min-w-0 component:items-center component:[border-radius:8px] component:[border:1px_solid_#e4e7ed]
  component:[background:#f5f7fb] component:[&:focus-within]:[box-shadow:0_0_0_2px_#2563eb1f] component:[&:focus-within]:[border-color:var(--color-brand)]
  component:[&_input]:h-full component:[&_input]:w-full component:[&_input]:min-w-0 component:[&_input]:text-[length:14px] component:[&_input]:text-[color:#172133]
  component:[&_input]:[outline:none] component:[&_input]:[padding:0_12px_0_0] component:[&_input]:[border-radius:8px] component:[&_input]:[border:0_none_currentColor]
  component:[&_input]:[background:transparent] component:[&_input::placeholder]:text-[color:#64748b] component:[&_input::placeholder]:opacity-[1]
  component:max-767:[grid-column:1_/_-1] component:max-767:[grid-row:2] component:max-767:w-full component:max-767:[&_input]:text-[length:16px]
  component:[.site-header_&]:h-[42px] component:[.site-header_&]:[transition:border-color_var(--header-motion),_box-shadow_var(--header-motion)]
  component:[.site-header_&]:[border-radius:100px] component:[.site-header_&]:[border:1px_solid_transparent] component:[.site-header_&]:[background:var(--header-field)]
  component:[.site-header_&:focus-within]:[box-shadow:0_0_0_3px_#ffd43b40,_0_2px_10px_#ffd43b20] component:[.site-header_&:focus-within]:[border-color:var(--header-accent)]
  component:[.site-header_&_input]:text-[length:11px] component:[.site-header_&_input]:[padding:0_6px_0_14px] component:[.site-header_&_input]:[border-radius:100px]
  component:max-767:[.site-header_&_input]:text-[length:16px]
`} role="search" action={paths.products} onSubmit={handleSubmit}>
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
      <button className={`
search-submit
  component:grid component:h-[40px] component:w-[40px] component:shrink-[0] component:place-items-center component:text-[color:#64748b] component:[border-radius:7px]
  component:[&:hover]:text-[color:var(--color-brand)] component:[.site-header_&]:mr-[3px] component:[.site-header_&]:h-[34px] component:[.site-header_&]:w-[34px]
  component:[.site-header_&]:text-[color:#172133] component:[.site-header_&]:[transition:background_var(--header-motion),_transform_var(--header-motion)]
  component:[.site-header_&]:[border-radius:50%] component:[.site-header_&]:[background:var(--header-accent)] component:[.site-header_&:hover]:[transform:scale(1.05)]
  component:[.site-header_&:hover]:[background:#ffdf6b]
`} type="submit" aria-label="Tìm kiếm">
        <StoreIcon name="search" size={18} />
      </button>
    </form>
  );
}
