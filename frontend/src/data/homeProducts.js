import laptop from '../assets/products/laptop.svg';
import phone from '../assets/products/phone.svg';
import headphones from '../assets/products/headphones.svg';
import accessories from '../assets/products/mouse.svg';
import storage from '../assets/products/storage.svg';
import desktop from '../assets/products/desktop.svg';

const product = (id, slug, name, price, image, rating, sold, details = {}) => ({
  id, slug, name, price, image, rating, sold, reviewCount: 125, ...details,
});

// Dữ liệu của trang chủ, tách riêng để không thay đổi dữ liệu danh sách sản phẩm.
export const discountedProducts = [
  product('home-01', 'samsung-galaxy-a55', 'Samsung Galaxy A55', 8990000, phone, 4.8, 500, { originalPrice: 10490000 }),
  product('home-02', 'lenovo-ideapad-slim-5', 'Lenovo IdeaPad Slim 5', 15990000, laptop, 4.7, 240, { originalPrice: 17490000 }),
  product('home-03', 'tai-nghe-sony-wh-ch520', 'Tai nghe Sony WH-CH520', 990000, headphones, 4.9, 120, { originalPrice: 1290000 }),
  product('home-04', 'ssd-samsung-1tb', 'SSD Samsung 1TB', 1650000, storage, 4.6, 360, { originalPrice: 1990000 }),
];

export const bestSellingProducts = [
  product('home-05', 'iphone-15-128gb', 'iPhone 15 128GB', 16990000, phone, 4.7, 80),
  product('home-06', 'asus-vivobook-15', 'ASUS Vivobook 15', 13490000, laptop, 4.9, 120),
  product('home-07', 'chuot-logitech-g304', 'Chuột Logitech G304', 790000, accessories, 4.9, 120),
  product('home-08', 'loa-jbl-flip-6', 'Loa JBL Flip 6', 2490000, headphones, 4.8, 500),
];

export const newProducts = [
  product('home-09', 'xiaomi-redmi-note-13', 'Xiaomi Redmi Note 13', 4890000, phone, 4.9, 420, { badge: 'MỚI' }),
  product('home-10', 'hp-pavilion-14', 'HP Pavilion 14', 14990000, laptop, 4.8, 185, { badge: 'MỚI' }),
  product('home-11', 'pc-gaming-rtx-4060', 'PC Gaming RTX 4060', 24990000, desktop, 4.7, 80, { badge: 'MỚI' }),
  product('home-12', 'apple-watch-se', 'Apple Watch SE', 5990000, storage, 4.6, 360, { badge: 'MỚI' }),
];
