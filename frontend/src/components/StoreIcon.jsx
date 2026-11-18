const shapes = {
  filter: <path d="M3 4h18l-7 8v7l-4 2v-9L3 4Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  user: <><circle cx="12" cy="7" r="4" /><path d="M4 22v-2a8 8 0 0 1 16 0v2" /></>,
  cart: <><path d="M2 3h3l3 13h11l3-10H6" /><circle cx="9" cy="21" r="1" /><circle cx="18" cy="21" r="1" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  chevron: <path d="m8 10 4 4 4-4" />,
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
  'o-cung': <><rect x="4" y="5" width="16" height="15" rx="3" /><rect x="8" y="9" width="8" height="7" rx="1" /><path d="M8 1v4m8-4v4M8 20v3m8-3v3" /></>,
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
    <svg className={`store-icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {shapes[name] ?? shapes['phu-kien']}
    </svg>
  );
}
