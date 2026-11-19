import laptopImage from '../assets/products/laptop.svg';
import phoneImage from '../assets/products/phone.svg';
import headphonesImage from '../assets/products/headphones.svg';
import mouseImage from '../assets/products/mouse.svg';
import storageImage from '../assets/products/storage.svg';

// Dữ liệu trang chủ khi chưa kết nối danh sách sản phẩm với API.
const originalPrices = {
  'sp-01': 17490000,
  'sp-05': 11490000,
  'sp-09': 2990000,
  'sp-17': 2490000,
};

export const mockProducts = [
  { id: 'sp-01', slug: 'laptop-lenovo-ideapad-slim-3', name: 'Laptop Lenovo IdeaPad Slim 3', price: 15990000, categorySlug: 'laptop', createdAt: '2026-11-12', image: laptopImage, imageAlt: 'Hình minh họa laptop' },
  { id: 'sp-02', slug: 'laptop-asus-vivobook-15', name: 'Laptop ASUS Vivobook 15', price: 17490000, categorySlug: 'laptop', createdAt: '2026-11-06', image: laptopImage, imageAlt: 'Hình minh họa laptop' },
  { id: 'sp-03', slug: 'laptop-dell-inspiron-15', name: 'Laptop Dell Inspiron 15', price: 18990000, categorySlug: 'laptop', createdAt: '2026-11-04', image: laptopImage, imageAlt: 'Hình minh họa laptop' },
  { id: 'sp-04', slug: 'laptop-hp-pavilion-14', name: 'Laptop HP Pavilion 14', price: 16490000, categorySlug: 'laptop', createdAt: '2026-11-02', image: laptopImage, imageAlt: 'Hình minh họa laptop' },
  { id: 'sp-05', slug: 'dien-thoai-samsung-galaxy-a56', name: 'Điện thoại Samsung Galaxy A56', price: 9990000, categorySlug: 'dien-thoai', createdAt: '2026-11-11', image: phoneImage, imageAlt: 'Hình minh họa điện thoại' },
  { id: 'sp-06', slug: 'dien-thoai-iphone-16', name: 'Điện thoại iPhone 16', price: 21990000, categorySlug: 'dien-thoai', createdAt: '2026-11-07', image: phoneImage, imageAlt: 'Hình minh họa điện thoại' },
  { id: 'sp-07', slug: 'dien-thoai-oppo-reno13', name: 'Điện thoại OPPO Reno13', price: 11990000, categorySlug: 'dien-thoai', createdAt: '2026-11-05', image: phoneImage, imageAlt: 'Hình minh họa điện thoại' },
  { id: 'sp-08', slug: 'dien-thoai-xiaomi-redmi-note-14', name: 'Điện thoại Xiaomi Redmi Note 14', price: 5490000, categorySlug: 'dien-thoai', createdAt: '2026-11-03', image: phoneImage, imageAlt: 'Hình minh họa điện thoại' },
  { id: 'sp-09', slug: 'tai-nghe-sony-wh-ch720n', name: 'Tai nghe Sony WH-CH720N', price: 2490000, categorySlug: 'tai-nghe', createdAt: '2026-11-10', image: headphonesImage, imageAlt: 'Hình minh họa tai nghe chụp tai' },
  { id: 'sp-10', slug: 'tai-nghe-jbl-tune-770nc', name: 'Tai nghe JBL Tune 770NC', price: 2290000, categorySlug: 'tai-nghe', createdAt: '2026-11-06', image: headphonesImage, imageAlt: 'Hình minh họa tai nghe chụp tai' },
  { id: 'sp-11', slug: 'tai-nghe-marshall-major-iv', name: 'Tai nghe Marshall Major IV', price: 2990000, categorySlug: 'tai-nghe', createdAt: '2026-11-04', image: headphonesImage, imageAlt: 'Hình minh họa tai nghe chụp tai' },
  { id: 'sp-12', slug: 'tai-nghe-sennheiser-hd-450bt', name: 'Tai nghe Sennheiser HD 450BT', price: 3490000, categorySlug: 'tai-nghe', createdAt: '2026-11-02', image: headphonesImage, imageAlt: 'Hình minh họa tai nghe chụp tai' },
  { id: 'sp-13', slug: 'chuot-logitech-mx-master-3s', name: 'Chuột Logitech MX Master 3S', price: 1690000, categorySlug: 'phu-kien', createdAt: '2026-11-08', image: mouseImage, imageAlt: 'Hình minh họa chuột không dây' },
  { id: 'sp-14', slug: 'chuot-razer-deathadder-v3', name: 'Chuột Razer DeathAdder V3', price: 1490000, categorySlug: 'phu-kien', createdAt: '2026-11-06', image: mouseImage, imageAlt: 'Hình minh họa chuột không dây' },
  { id: 'sp-15', slug: 'chuot-microsoft-bluetooth', name: 'Chuột Microsoft Bluetooth', price: 590000, categorySlug: 'phu-kien', createdAt: '2026-11-04', image: mouseImage, imageAlt: 'Hình minh họa chuột không dây' },
  { id: 'sp-16', slug: 'chuot-dareu-lm115g', name: 'Chuột DareU LM115G', price: 190000, categorySlug: 'phu-kien', createdAt: '2026-11-02', image: mouseImage, imageAlt: 'Hình minh họa chuột không dây' },
  { id: 'sp-17', slug: 'ssd-samsung-990-evo-1tb', name: 'SSD Samsung 990 EVO 1TB', price: 2090000, categorySlug: 'o-cung', createdAt: '2026-11-09', image: storageImage, imageAlt: 'Hình minh họa ổ lưu trữ SSD' },
  { id: 'sp-18', slug: 'ssd-kingston-nv3-1tb', name: 'SSD Kingston NV3 1TB', price: 1590000, categorySlug: 'o-cung', createdAt: '2026-11-07', image: storageImage, imageAlt: 'Hình minh họa ổ lưu trữ SSD' },
  { id: 'sp-19', slug: 'ssd-wd-blue-sn580-1tb', name: 'SSD WD Blue SN580 1TB', price: 1790000, categorySlug: 'o-cung', createdAt: '2026-11-05', image: storageImage, imageAlt: 'Hình minh họa ổ lưu trữ SSD' },
  { id: 'sp-20', slug: 'ssd-crucial-p3-plus-1tb', name: 'SSD Crucial P3 Plus 1TB', price: 1690000, categorySlug: 'o-cung', createdAt: '2026-11-03', image: storageImage, imageAlt: 'Hình minh họa ổ lưu trữ SSD' },
].map((product) => ({ ...product, originalPrice: originalPrices[product.id] }));
