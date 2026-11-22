import gigabyte from '../assets/abs/h1.png';
import intel from '../assets/abs/h2.png';
import iphone from '../assets/abs/h3.png';
import galaxy from '../assets/abs/h4.png';
import airpods from '../assets/abs/h5.png';
import accessories from '../assets/abs/h6.jpg';

// Each carousel has its own sequence and timer. Images are supplied by the store.
export const advertisementGroups = [
  { id: 'left', label: 'Ưu đãi laptop, iPhone và âm thanh', interval: 4000, slides: [
    { src: gigabyte, alt: 'Laptop Gigabyte Gaming RTX 40 Series và ưu đãi đi kèm', to: '/san-pham?danhMuc=laptop' },
    { src: iphone, alt: 'Khám phá iPhone Duo và chương trình thu cũ đổi mới', to: '/san-pham?danhMuc=dien-thoai&brands=Apple' },
    { src: airpods, alt: 'AirPods 5 với tính năng chủ động khử tiếng ồn', to: '/san-pham?danhMuc=tai-nghe&brands=Apple' },
  ] },
  { id: 'right', label: 'Ưu đãi công nghệ Intel, Galaxy và phụ kiện', interval: 5000, slides: [
    { src: intel, alt: 'Trải nghiệm AI với bộ xử lý Intel Core Ultra', to: '/san-pham?danhMuc=laptop' },
    { src: galaxy, alt: 'Samsung Galaxy Z Fold và Flip cùng chương trình ưu đãi', to: '/san-pham?danhMuc=dien-thoai&brands=Samsung' },
    { src: accessories, alt: 'Phụ kiện online: tai nghe, bàn phím, chuột và thiết bị công nghệ', to: '/san-pham', background: '#ffe34e', width: 680, height: 240 },
  ] },
];
