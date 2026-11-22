import { categories } from './storefront.js';

// Hãng và dòng sản phẩm dùng tìm kiếm theo từ khóa trong danh mục tương ứng.
// Chỉ dùng các bộ lọc có trong hợp đồng tìm kiếm hiện tại của frontend.
const keywordItem = (label, keyword = label) => ({ label, filters: { keyword } });
const priceItem = (label, minPrice, maxPrice) => ({ label, filters: { minPrice, maxPrice } });

const navigation = [
  {
    slug: 'dien-thoai',
    groups: [
      { id: 'brands', title: 'Thương hiệu', items: [
        keywordItem('Apple (iPhone)', 'iPhone'), keywordItem('Samsung'), keywordItem('Xiaomi'),
        keywordItem('OPPO'), keywordItem('vivo'), keywordItem('realme'),
      ] },
      { id: 'series', title: 'Dòng sản phẩm', items: [
        keywordItem('iPhone 16'), keywordItem('iPhone 15'), keywordItem('Samsung Galaxy S', 'Galaxy S'),
        keywordItem('Samsung Galaxy A', 'Galaxy A'), keywordItem('Xiaomi Redmi', 'Redmi'), keywordItem('OPPO Reno', 'Reno'),
      ] },
      { id: 'price', title: 'Chọn theo giá', items: [
        priceItem('Dưới 5 triệu', 0, 4999999), priceItem('Từ 5 đến 10 triệu', 5000000, 9999999),
        priceItem('Từ 10 đến 20 triệu', 10000000, 19999999), priceItem('Từ 20 triệu', 20000000),
      ] },
    ],
  },
  {
    slug: 'laptop',
    groups: [
      { id: 'brands', title: 'Thương hiệu', items: [
        keywordItem('Apple (MacBook)', 'MacBook'), keywordItem('ASUS'), keywordItem('Lenovo'),
        keywordItem('Dell'), keywordItem('HP'), keywordItem('Acer'), keywordItem('MSI'),
      ] },
      { id: 'series', title: 'Dòng sản phẩm', items: [
        keywordItem('MacBook Air'), keywordItem('ASUS Vivobook', 'Vivobook'), keywordItem('Lenovo IdeaPad', 'IdeaPad'),
        keywordItem('Dell Inspiron', 'Inspiron'), keywordItem('HP Pavilion', 'Pavilion'), keywordItem('Laptop Gaming', 'Gaming'),
      ] },
      { id: 'price', title: 'Chọn theo giá', items: [
        priceItem('Dưới 15 triệu', 0, 14999999), priceItem('Từ 15 đến 20 triệu', 15000000, 19999999),
        priceItem('Từ 20 đến 30 triệu', 20000000, 29999999), priceItem('Từ 30 triệu', 30000000),
      ] },
    ],
  },
  {
    slug: 'tai-nghe',
    groups: [
      { id: 'brands', title: 'Thương hiệu', items: [
        keywordItem('Sony'), keywordItem('JBL'), keywordItem('Marshall'), keywordItem('Sennheiser'),
        keywordItem('Apple (AirPods)', 'AirPods'), keywordItem('Logitech'),
      ] },
      { id: 'series', title: 'Dòng sản phẩm', items: [
        keywordItem('Sony WH'), keywordItem('JBL Tune'), keywordItem('Marshall Major'),
        keywordItem('Sennheiser HD'), keywordItem('AirPods'), keywordItem('Tai nghe Gaming', 'Gaming'),
      ] },
      { id: 'price', title: 'Chọn theo giá', items: [
        priceItem('Dưới 1 triệu', 0, 999999), priceItem('Từ 1 đến 3 triệu', 1000000, 2999999),
        priceItem('Từ 3 đến 5 triệu', 3000000, 4999999), priceItem('Từ 5 triệu', 5000000),
      ] },
    ],
  },
  {
    slug: 'phu-kien',
    groups: [
      { id: 'brands', title: 'Thương hiệu', items: [
        keywordItem('Logitech'), keywordItem('Razer'), keywordItem('Microsoft'), keywordItem('DareU'),
        keywordItem('Anker'), keywordItem('UGREEN'),
      ] },
      { id: 'types', title: 'Loại phụ kiện', items: [
        keywordItem('Chuột'), keywordItem('Bàn phím'), keywordItem('Sạc dự phòng'),
        keywordItem('Cáp sạc'), keywordItem('Hub chuyển đổi', 'Hub'), keywordItem('Ốp lưng'),
      ] },
      { id: 'price', title: 'Chọn theo giá', items: [
        priceItem('Dưới 500 nghìn', 0, 499999), priceItem('Từ 500 nghìn đến 1 triệu', 500000, 999999),
        priceItem('Từ 1 đến 2 triệu', 1000000, 1999999), priceItem('Từ 2 triệu', 2000000),
      ] },
    ],
  },
  {
    slug: 'o-cung',
    groups: [
      { id: 'brands', title: 'Thương hiệu', items: [
        keywordItem('Samsung'), keywordItem('Kingston'), keywordItem('Western Digital', 'WD'),
        keywordItem('Crucial'), keywordItem('Seagate'), keywordItem('SanDisk'),
      ] },
      { id: 'types', title: 'Loại lưu trữ', items: [
        keywordItem('Ổ cứng SSD', 'SSD'), keywordItem('Ổ cứng HDD', 'HDD'),
        keywordItem('USB'), keywordItem('Thẻ nhớ'),
      ] },
      { id: 'capacity', title: 'Dung lượng', items: [
        keywordItem('256GB'), keywordItem('512GB'), keywordItem('1TB'), keywordItem('2TB'),
      ] },
      { id: 'price', title: 'Chọn theo giá', items: [
        priceItem('Dưới 1 triệu', 0, 999999), priceItem('Từ 1 đến 2 triệu', 1000000, 1999999),
        priceItem('Từ 2 đến 3 triệu', 2000000, 2999999), priceItem('Từ 3 triệu', 3000000),
      ] },
    ],
  },
];

export const categoryNavigation = navigation.map((item) => ({
  ...categories.find((category) => category.slug === item.slug),
  ...item,
}));
