const shapes = {
  payment: <><rect x="2" y="4" width="20" height="16" rx="3" /><path d="M2 9h20M6 15h4" /></>,
  chart: <><path d="M3 3v18h18" /><path d="M7 17v-5m5 5V7m5 10V4" /></>,
  ticket: <><path d="M4 4h16a1 1 0 0 1 1 1v4a3 3 0 0 0 0 6v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4a3 3 0 0 0 0-6V5a1 1 0 0 1 1-1Z" /><path d="M15 4v3m0 4v2m0 4v3" /></>,
  reviews: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /><path d="M8 9h8M8 13h5" /></>,
  filter: <path d="M3 4h18l-7 8v7l-4 2v-9L3 4Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  user: <><circle cx="12" cy="7" r="4" /><path d="M4 22v-2a8 8 0 0 1 16 0v2" /></>,
  cart: <><path d="M2 3h3l3 13h11l3-10H6" /><circle cx="9" cy="21" r="1" /><circle cx="18" cy="21" r="1" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  chevron: <path d="m8 10 4 4 4-4" />,
  facebook: <path d="M14 22v-8h3l.5-4H14V8c0-1.2.4-2 2-2h2V2.3A25 25 0 0 0 15 2c-3 0-5 1.8-5 5v3H7v4h3v8Z" fill="currentColor" stroke="none" />,
  youtube: <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3Z" fill="currentColor" stroke="none" /></>,
  tiktok: <path d="M14 2h3c.2 2.5 1.6 4 4 4.3v3.1a9 9 0 0 1-4-1.3V16a6 6 0 1 1-6-6h1v3.2a3 3 0 1 0 2 2.8Z" fill="currentColor" stroke="none" />,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  dashboard: <><rect x="3" y="3" width="18" height="18" rx="1" /><path d="M9 3v18M9 10h12" /></>,
  orders: <><rect x="3" y="3" width="18" height="18" rx="1" /><path d="M8 8h8v8H8z" /></>,
  products: <><rect x="3" y="3" width="18" height="18" rx="1" /><path d="M9 3v18m6-18v18M3 9h18M3 15h18" /></>,
  users: <><circle cx="12" cy="6" r="3" /><path d="M7 21v-6a5 5 0 0 1 10 0v6H7Z" /></>,
  list: <><rect x="3" y="3" width="18" height="18" rx="1" /><path d="M7 8h10M7 12h10M7 16h10" /></>,
  settings: <><path d="m9 2-.5 3-2 .9L4 4.5 1.5 9l2.5 2v2l-2.5 2L4 19.5l2.5-1.4 2 .9.5 3h6l.5-3 2-.9 2.5 1.4 2.5-4.5-2.5-2v-2l2.5-2L20 4.5l-2.5 1.4-2-.9L15 2H9Z" /><circle cx="12" cy="12" r="3" /></>,
  laptop: <><rect x="4" y="3" width="16" height="13" rx="1.5" /><path d="M2 19h20l-2 3H4l-2-3Zm7 0h6" /></>,
  desktop: <><rect x="1" y="4" width="15" height="12" rx="1" /><path d="M8.5 16v4M5 20h7" /><rect x="19" y="4" width="4" height="17" rx="1" /><path d="M20.5 7h1m-1 3h1m-.5 7v1" /></>,
  'dien-thoai': <><rect x="6" y="1.5" width="12" height="21" rx="2.5" /><path d="M10 19h4" /></>,
  'tai-nghe': <><path d="M3 14v-3a9 9 0 0 1 18 0v3" /><rect x="1.5" y="12" width="5" height="9" rx="2" /><rect x="17.5" y="12" width="5" height="9" rx="2" /></>,
  'phu-kien': <><rect x="5" y="3" width="14" height="16" rx="3" /><path d="M9 7h1m4 0h1m-6 4h1m4 0h1M9 18v4m6-4v4" /></>,
  'o-cung': <><rect x="4" y="2" width="16" height="20" rx="2" /><circle cx="12" cy="10" r="5" /><circle cx="12" cy="10" r="1" /><path d="m13 11 3 3M8 18h5m3 0h.01" /></>,
  chuot: <><rect x="5" y="2" width="14" height="20" rx="7" /><path d="M12 2v7M5 10h14" /><rect x="11" y="5" width="2" height="4" rx="1" /></>,
  'ban-phim': <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M5 9h1m3 0h1m3 0h1m3 0h2M5 12h1m3 0h1m3 0h1m3 0h2M5 15h1m3 0h6m3 0h1" /></>,
  'sac-du-phong': <><rect x="5" y="3" width="14" height="19" rx="3" /><path d="M9 3V1h6v2M8 7h1m3 0h.01m3 0h.01m-3 3-3 5h4l-2 4 5-6h-4l1-3Z" /></>,
  shield: <><path d="m12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5l8-3Z" /><path d="m8 11 3 3 5-6" /></>,
  warranty: <><path d="M21 12a9 9 0 1 1-9-9m4-1v6h6" /><path d="m8 12 3 3 6-7" /></>,
  truck: <><rect x="1" y="5" width="13" height="13" rx="1.5" /><path d="M14 9h5l4 5v4h-4m-5 0H8" /><circle cx="5" cy="19" r="2" /><circle cx="17" cy="19" r="2" /></>,
  support: <><path d="M3 14v-3a9 9 0 0 1 18 0v5m0 3c0 3-3 3-7 3" /><rect x="1.5" y="12" width="5" height="8" rx="2" /><rect x="17.5" y="12" width="5" height="8" rx="2" /><path d="M11 22h3" /></>,
  phone: <path d="m5 2 4 5-3 3c2 4 4 6 8 8l3-3 5 4-2 3C10 23 1 14 2 4l3-2Z" />,
  eye: <><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" /><circle cx="12" cy="12" r="3" /></>,
  'eye-off': <><path d="m3 3 18 18M9.5 5.3A12 12 0 0 1 12 5c7 0 11 7 11 7a20 20 0 0 1-4 4M6 6C3 8 1 12 1 12s4 7 11 7a12 12 0 0 0 5-1M10 10a3 3 0 0 0 4 4" /></>,
};

export default function StoreIcon({ name, size = 24, className = '' }) {
  return (
    <svg className={(`store-icon ${className}` || '') + " component:inline-block component:shrink-[0] component:align-middle component:[.category-toggle_>_&:last-child]:ml-0 component:[.category-toggle_>_&:last-child]:[transition:transform_.15s] component:[.category-row-button_>_&:last-child]:[transform:rotate(-90deg)] component:[.category-row-button_>_&:last-child]:text-[color:#929292] component:[.category-row-button.is-active_>_&:last-child]:text-[color:#765a13] component:[.promo-banner_>_&]:text-[color:#707070] component:[.nav-hotline_&]:text-[color:#d12d32] component:max-1199:[.promo-banner_>_&]:h-[46px] component:max-1199:[.promo-banner_>_&]:w-[46px] component:max-1023:[.promo-banner_>_&]:h-[38px] component:max-1023:[.promo-banner_>_&]:w-[38px] component:max-767:[.category-row-button_>_&:first-child]:h-[18px] component:max-767:[.category-row-button_>_&:first-child]:w-[18px] component:max-767:[.category-row-button_>_&:last-child]:h-[12px] component:max-767:[.category-row-button_>_&:last-child]:w-[12px] component:max-767:[.category-row-button_>_&:last-child]:[transform:none] component:max-767:[.promo-banner_>_&]:h-[46px] component:max-767:[.promo-banner_>_&]:w-[46px] component:max-767:[.category-symbol_&]:h-[40px] component:max-767:[.category-symbol_&]:w-[40px] component:max-479:[.promo-banner_>_&]:h-[36px] component:max-479:[.promo-banner_>_&]:w-[36px] component:[.site-header_.header-action_&]:h-[28px] component:[.site-header_.header-action_&]:w-[28px] component:[.site-header_.header-action_&]:[stroke-width:1.9] component:[.category-row-button_>_&]:shrink-[0] override:[.advertisement-prev_&]:[transform:rotate(180deg)] component:[.store-commitments_.commitment-card_>_&]:[grid-row:1_/_3] component:[.store-commitments_.commitment-card_>_&]:h-[28px] component:[.store-commitments_.commitment-card_>_&]:w-[28px] component:[.store-commitments_.commitment-card_>_&]:self-center component:[.store-commitments_.commitment-card_>_&]:[stroke-width:1.4] component:[.store-commitments_.commitment-card_>_&]:text-[color:#111827] component:[.store-commitments_.commitment-card_>_&]:[transition:color_.3s_ease] component:can-hover:[.store-commitments_.commitment-card:hover_>_&]:text-[color:#2563eb] component:motion-reduce:[.store-commitments_.commitment-card_>_&]:[transition:none] component:[.product-detail-page_.pd-policies_&]:text-[color:var(--pd-muted)] component:[.product-detail-page_.pd-related-heading_a_&]:align-middle component:max-860:[.product-detail-page_.pd-mobile-purchase_.detail-add-button_&]:hidden component:[.cart-empty_>_&]:text-[color:#263238] override:[.cart-view_.cart-back_&]:[transform:rotate(180deg)] override:[.cart-view_.cart-empty-icon_&]:[stroke-width:1.3] override:[.co-page_.co-back_&]:[transform:rotate(180deg)]"} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {shapes[name] ?? shapes['phu-kien']}
    </svg>
  );
}
