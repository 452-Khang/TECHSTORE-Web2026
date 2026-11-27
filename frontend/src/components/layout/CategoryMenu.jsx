import { Link, useLocation } from 'react-router-dom';
import { paths } from '../../config/storefront.js';
import CategoryDropdown from './CategoryDropdown.jsx';
import StoreIcon from '../StoreIcon.jsx';

const links = [
  { label: 'Trang chủ', to: paths.home },
  { label: 'Sản phẩm', to: paths.products },
  { label: 'Danh mục', dropdown: true },
  { label: 'Liên hệ', to: '/lien-he' },
];

export default function CategoryMenu({ showHotline = false }) {
  const { pathname } = useLocation();

  return (
    <nav id="store-navigation" className={`
category-nav
  component:relative component:z-[20] component:[border-bottom-width:1px] component:[border-bottom-style:solid] component:[border-bottom-color:#e8dfbd]
  component:[background:#fff3c2] component:[.site-header_&]:static component:[.site-header_&]:min-w-0 component:[.site-header_&]:[border:0_none_currentColor]
  component:[.site-header_&]:[background:transparent] component:max-1023:[.site-header_&]:absolute component:max-1023:[.site-header_&]:top-full
  component:max-1023:[.site-header_&]:hidden component:max-1023:[.site-header_&]:right-0 component:max-1023:[.site-header_&]:left-0
  component:max-1023:[.site-header_&]:[box-shadow:0_8px_18px_#17213312] component:max-1023:[.site-header_&]:[border-bottom-width:1px]
  component:max-1023:[.site-header_&]:[border-bottom-style:solid] component:max-1023:[.site-header_&]:[border-bottom-color:#e5e7eb]
  component:max-1023:[.site-header_&]:[background:#fff9e5] component:max-1023:[.site-header.is-menu-open_&]:block
`} aria-label="Điều hướng cửa hàng">
      <div className={`
store-container category-nav-content
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:flex component:min-h-[44px] component:items-center
  component:[gap:26px] component:max-1199:w-[calc(100%_-_64px)] component:max-1199:[gap:24px] component:max-1023:[gap:20px] component:max-767:w-[calc(100%_-_32px)]
  component:max-767:flex-wrap component:max-767:pt-[3px] component:max-767:pb-[3px] component:max-767:[gap:0] component:[.site-header_&]:min-h-[64px]
  component:[.site-header_&]:w-auto component:[.site-header_&]:[padding:0] component:[.site-header_&]:[margin:0px] component:[.site-header_&]:[gap:14px]
  component:max-1023:[.site-header_&]:ml-auto component:max-1023:[.site-header_&]:mr-auto component:max-1023:[.site-header_&]:min-h-0
  component:max-1023:[.site-header_&]:w-[calc(100%_-_48px)] component:max-1023:[.site-header_&]:flex-wrap component:max-1023:[.site-header_&]:pt-[12px]
  component:max-1023:[.site-header_&]:pb-[12px] component:max-1023:[.site-header_&]:[gap:12px] component:max-767:[.site-header_&]:w-[calc(100%_-_32px)]
`}>
        <ul className={`
store-nav-links
  component:flex component:min-w-0 component:flex-wrap component:items-center component:[gap:30px] component:[&_>_li_>_a]:flex component:[&_>_li_>_a]:min-h-[44px]
  component:[&_>_li_>_a]:items-center component:[&_>_li_>_a]:text-[length:14px] component:[&_>_li_>_a]:whitespace-nowrap component:[&_>_li_>_a]:text-[color:#202020]
  component:[&_>_li_>_a:hover]:underline-offset-[4px] component:[&_>_li_>_a:hover]:[text-decoration-line:underline] component:[&_>_li_>_a:hover]:[text-decoration-style:solid]
  component:[&_>_li_>_a:hover]:[text-decoration-color:currentColor] component:[&_>_li_>_a:hover]:[text-decoration-thickness:auto] component:[&_>_li_>_a[aria-current]]:[font-weight:600]
  component:max-1199:[gap:24px] component:max-1023:[gap:18px] component:max-767:flex-[1] component:max-767:justify-end component:max-767:[gap:18px]
  component:max-767:[&_>_li_>_a]:min-h-[42px] component:max-767:[&_>_li_>_a]:text-[length:12px] component:max-479:[gap:14px]
  component:[.site-header_&]:flex-nowrap component:[.site-header_&]:[gap:18px] component:[.site-header_&_>_li_>_a]:relative component:[.site-header_&_>_li_>_a]:min-h-[44px]
  component:[.site-header_&_>_li_>_a]:text-[length:16px] component:[.site-header_&_>_li_>_a]:[font-weight:400] component:[.site-header_&_>_li_>_a]:[transition:color_var(--header-motion)]
  component:[.site-header_&_>_li_>_a[aria-current]]:[font-weight:400] component:[.site-header_&_>_li_>_a::after]:absolute component:[.site-header_&_>_li_>_a::after]:right-0
  component:[.site-header_&_>_li_>_a::after]:bottom-[3px] component:[.site-header_&_>_li_>_a::after]:left-0 component:[.site-header_&_>_li_>_a::after]:h-[2px]
  component:[.site-header_&_>_li_>_a::after]:[transform-origin:left] component:[.site-header_&_>_li_>_a::after]:[transform:scaleX(0)] component:[.site-header_&_>_li_>_a::after]:[content:'']
  component:[.site-header_&_>_li_>_a::after]:[transition:transform_var(--header-motion)] component:[.site-header_&_>_li_>_a::after]:[background:var(--header-accent)]
  component:[.site-header_&_>_li_>_a:hover]:text-[color:var(--header-link-hover)] component:[.site-header_&_>_li_>_a:hover]:[text-decoration-line:none]
  component:[.site-header_&_>_li_>_a:hover]:[text-decoration-style:solid] component:[.site-header_&_>_li_>_a:hover]:[text-decoration-color:currentColor]
  component:[.site-header_&_>_li_>_a:hover]:[text-decoration-thickness:auto] component:[.site-header_&_>_li_>_a:hover::after]:[transform:scaleX(1)]
  component:[.site-header_&_>_li_>_a:focus-visible::after]:[transform:scaleX(1)] component:max-1279:[.site-header_&]:[gap:14px] component:max-1023:[.site-header_&]:flex-wrap
  component:max-1023:[.site-header_&]:justify-start component:max-1023:[.site-header_&]:gap-y-[6px] component:max-1023:[.site-header_&]:gap-x-[18px]
`}>
          {links.map((item) => <li key={item.label}>{item.dropdown
            ? <CategoryDropdown />
            : <Link to={item.to} aria-current={pathname === item.to ? 'page' : undefined}>{item.label}</Link>}</li>)}
        </ul>
        {showHotline && <p className={`
nav-hotline
  component:ml-auto component:flex component:shrink-[0] component:items-center component:text-[length:11px] component:text-[color:#202020] component:[gap:6px]
  component:max-1023:hidden component:[.site-header_&]:hidden component:max-1023:[.site-header_&]:flex component:max-1023:[.site-header_&]:w-full
  component:max-1023:[.site-header_&]:[margin:0px] override:max-767:[.site-header_&]:hidden
`}><StoreIcon name="phone" size={14} />Hotline: 1900 XXXX</p>}
      </div>
    </nav>
  );
}
