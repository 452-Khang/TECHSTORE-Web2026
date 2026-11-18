import phoneImage from '../assets/products/phone.svg';
import laptopImage from '../assets/products/laptop.svg';
import headphonesImage from '../assets/products/headphones.svg';

// Chỉ dùng tại /mau-bo-loc. Giá và sản phẩm đều là dữ liệu minh họa.
export const filterDemoProducts = [
  { id: 1, name: 'iPhone 16 128GB', brand: 'Apple', price: 21990000, image: phoneImage },
  { id: 2, name: 'Samsung Galaxy A16', brand: 'Samsung', price: 4490000, image: phoneImage },
  { id: 3, name: 'Xiaomi Redmi Note 14', brand: 'Xiaomi', price: 4990000, image: phoneImage },
  { id: 4, name: 'OPPO Reno13 5G', brand: 'OPPO', price: 11990000, image: phoneImage },
  { id: 5, name: 'ASUS Vivobook 15', brand: 'ASUS', price: 15990000, image: laptopImage },
  { id: 6, name: 'Lenovo IdeaPad Slim 3', brand: 'Lenovo', price: 12990000, image: laptopImage },
  { id: 7, name: 'Dell Inspiron 15', brand: 'Dell', price: 18990000, image: laptopImage },
  { id: 8, name: 'Sony WH-CH720N', brand: 'Sony', price: 2490000, image: headphonesImage },
  { id: 9, name: 'Samsung Galaxy A56', brand: 'Samsung', price: 8990000, image: phoneImage },
  { id: 10, name: 'iPhone 13 128GB', brand: 'Apple', price: 10990000, image: phoneImage },
  { id: 11, name: 'Xiaomi 14T', brand: 'Xiaomi', price: 9990000, image: phoneImage },
  { id: 12, name: 'OPPO A3x', brand: 'OPPO', price: 3490000, image: phoneImage },
];

export const filterDemoBrands = ['Apple', 'Samsung', 'Xiaomi', 'OPPO', 'ASUS', 'Lenovo', 'Dell', 'Sony'];
