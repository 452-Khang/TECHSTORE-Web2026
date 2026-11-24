import StoreIcon from './StoreIcon.jsx';


const commitments = [
  { icon: 'shield', title: 'Chính hãng 100%', description: 'Chỉ phân phối sản phẩm từ thương hiệu uy tín.' },
  { icon: 'truck', title: 'Giao nhanh toàn quốc', description: 'Xử lý đơn nhanh và vận chuyển toàn quốc.' },
  { icon: 'warranty', title: 'Bảo hành minh bạch', description: 'Hỗ trợ bảo hành rõ ràng và chuyên nghiệp.' },
  { icon: 'support', title: 'Hỗ trợ tận tâm', description: 'Luôn sẵn sàng đồng hành cùng khách hàng.' },
];

export default function StoreCommitments() {
  return (
    <section className="store-commitments home-section component:mt-[48px] component:max-767:mt-[32px] component:[.home-page-after-hero_&]:mt-[48px] component:max-767:[.home-page-after-hero_&]:mt-[32px]" aria-labelledby="commitments-title">
      <h2 id="commitments-title" className={`
section-title
  component:text-[length:22px] component:[line-height:30px] component:[font-weight:700] component:[--tw-tracking:-.4px] component:tracking-[-.4px]
  component:max-767:text-[length:18px] component:max-767:[line-height:26px] component:[.home-page-after-hero_&]:text-[length:21px]
  component:[.home-page-after-hero_&]:[--tw-tracking:-.45px] component:[.home-page-after-hero_&]:tracking-[-.45px] component:[.home-page-after-hero_&]:text-[color:#242424]
  component:max-767:[.home-page-after-hero_&]:text-[length:18px]
`}>CAM KẾT TỪ TECHSTORE</h2>
      <ul className={`
commitment-grid
  component:[.store-commitments_&]:mt-[28px] component:[.store-commitments_&]:grid component:[.store-commitments_&]:grid-cols-[repeat(4,_minmax(0,_1fr))]
  component:[.store-commitments_&]:[gap:12px] component:max-1023:[.store-commitments_&]:grid-cols-[repeat(4,_minmax(240px,_1fr))]
  component:max-1023:[.store-commitments_&]:[overflow-x:auto] component:max-1023:[.store-commitments_&]:pb-[8px] component:max-767:[.store-commitments_&]:mt-[20px]
`}>
        {commitments.map((item) => (
          <li className={`
commitment-card
  component:[.store-commitments_&]:grid component:[.store-commitments_&]:min-h-[110px] component:[.store-commitments_&]:min-w-0
  component:[.store-commitments_&]:grid-cols-[28px_minmax(0,_1fr)] component:[.store-commitments_&]:[align-content:center] component:[.store-commitments_&]:gap-x-[12px]
  component:[.store-commitments_&]:gap-y-[6px] component:[.store-commitments_&]:text-left component:[.store-commitments_&]:[transition:border-color_.3s_ease]
  component:[.store-commitments_&]:[padding:16px] component:[.store-commitments_&]:[border-radius:8px] component:[.store-commitments_&]:[border:1px_solid_#eeece7]
  component:[.store-commitments_&]:[background:#f7f8fa] component:[.store-commitments_&_h3]:text-[length:14px] component:[.store-commitments_&_h3]:text-[color:#111827]
  component:[.store-commitments_&_h3]:[line-height:1.4] component:[.store-commitments_&_h3]:[font-weight:600] component:[.store-commitments_&_p]:[grid-column:2]
  component:[.store-commitments_&_p]:text-[length:12px] component:[.store-commitments_&_p]:text-[color:#6b7280] component:[.store-commitments_&_p]:[line-height:1.5]
  component:can-hover:[.store-commitments_&:hover]:[border-color:#2563eb40] component:max-767:[.store-commitments_&]:min-h-[90px]
  component:max-767:[.store-commitments_&]:[padding:12px] component:motion-reduce:[.store-commitments_&]:[transition:none]
`} key={item.icon}>
            <StoreIcon name={item.icon} size={48} />
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
