import StoreIcon from './StoreIcon.jsx';
import './store-commitments.css';

const commitments = [
  { icon: 'shield', title: 'Chính hãng 100%', description: 'Chỉ phân phối sản phẩm từ thương hiệu uy tín.' },
  { icon: 'truck', title: 'Giao nhanh toàn quốc', description: 'Xử lý đơn nhanh và vận chuyển toàn quốc.' },
  { icon: 'warranty', title: 'Bảo hành minh bạch', description: 'Hỗ trợ bảo hành rõ ràng và chuyên nghiệp.' },
  { icon: 'support', title: 'Hỗ trợ tận tâm', description: 'Luôn sẵn sàng đồng hành cùng khách hàng.' },
];

export default function StoreCommitments() {
  return (
    <section className="store-commitments home-section" aria-labelledby="commitments-title">
      <h2 id="commitments-title" className="section-title">CAM KẾT TỪ TECHSTORE</h2>
      <ul className="commitment-grid">
        {commitments.map((item) => (
          <li className="commitment-card" key={item.icon}>
            <StoreIcon name={item.icon} size={48} />
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
