import { Link } from 'react-router-dom';
import { footerLinks } from '../../config/storefront.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="store-container">
        <p className="footer-tagline">TECHSTORE <span aria-hidden="true">|</span> Công nghệ cho mọi nhu cầu</p>
        <nav aria-label="Thông tin và hỗ trợ">
          <ul className="footer-links">
            {footerLinks.map((link) => (
              <li key={link.to}><Link to={link.to}>{link.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
