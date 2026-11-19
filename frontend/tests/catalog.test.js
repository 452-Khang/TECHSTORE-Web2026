import assert from 'node:assert/strict';
import test from 'node:test';
import { ProductApiError, ProductService } from '../src/services/ProductService.js';
import { catalogSearchParams, readCatalogQuery, validateCatalogQuery, validatePriceRange } from '../src/services/catalogQuery.js';
import { categoryPath } from '../src/config/storefront.js';

test('Submenu filters survive category resolution and pagination, including zero and encoded keywords', () => {
  const url = new URL(categoryPath('phu-kien', { keyword: 'Cáp sạc & Hub', minPrice: 0, maxPrice: 1000000 }), 'http://localhost');
  const query = readCatalogQuery(url.searchParams);
  assert.equal(url.pathname, '/san-pham');
  assert.equal(query.categorySlug, 'phu-kien');
  assert.equal(query.keyword, 'Cáp sạc & Hub');
  assert.equal(query.minPrice, '0');
  assert.equal(query.maxPrice, '1000000');
  const next = readCatalogQuery(catalogSearchParams(query, { categoryId: '20', page: 2 }));
  assert.equal(next.keyword, query.keyword);
  assert.equal(next.categoryId, '20');
  assert.equal(next.minPrice, '0');
  assert.equal(next.maxPrice, '1000000');
  assert.equal(next.page, 2);
  const unbounded = new URL(categoryPath('laptop', { minPrice: 30000000 }), 'http://localhost');
  assert.equal(unbounded.searchParams.has('maxPrice'), false);
  assert.equal(validatePriceRange(readCatalogQuery(unbounded.searchParams).minPrice, ''), '');
});

const product = (id) => ({ id, name: `Sản phẩm ${id}`, price: id * 1000, imageUrl: '/images/product.png' });
const result = (page = 1, totalCount = 25) => ({
  items: Array.from({ length: Math.min(12, Math.max(0, totalCount - (page - 1) * 12)) }, (_, index) => product((page - 1) * 12 + index + 1)),
  totalCount, page, pageSize: 12,
});

function mockResponse(t, payload, status = 200) {
  return t.mock.method(globalThis, 'fetch', async () => Response.json(payload, { status }));
}

test('Search sends encoded filters and requests exactly 12 items from the server', async (t) => {
  const fetch = mockResponse(t, { success: true, data: result(2) });
  const keyword = '  tai nghe & giá=0 #âm thanh  ';
  const data = await ProductService.search(keyword, '42', 0, 3000000, 'price-asc', 2);
  assert.equal(fetch.mock.callCount(), 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  const request = new URL(url, 'http://localhost');
  assert.equal(request.pathname, '/api/products');
  assert.deepEqual(Object.fromEntries(request.searchParams), {
    sort: 'price-asc', page: '2', pageSize: '12', keyword: keyword.trim(), categoryId: '42', minPrice: '0', maxPrice: '3000000',
  });
  assert.equal(options.headers.Accept, 'application/json');
  assert.ok(options.signal instanceof AbortSignal);
  assert.equal(data.items.length, 12);
  assert.equal(data.items[0].id, 13);
  assert.equal(data.items[0].image, '/images/product.png');
  assert.equal(data.items[0].slug, '13');
  assert.equal(data.totalCount, 25);
});

test('Last page, zero results and out of range pages use server metadata', async (t) => {
  const fetch = mockResponse(t, result(3));
  assert.equal((await ProductService.search('', '', '', '', 'newest', 3)).items.length, 1);
  fetch.mock.mockImplementation(async () => Response.json(result(1, 0)));
  assert.equal((await ProductService.search()).totalCount, 0);
  fetch.mock.mockImplementation(async () => Response.json(result(9)));
  assert.equal((await ProductService.search('', '', '', '', 'newest', 9)).items.length, 0);
});

test('Categories retain server IDs and slugs for existing menu URLs', async (t) => {
  mockResponse(t, { success: true, data: [{ id: 7, name: 'Laptop', slug: 'laptop' }] });
  assert.deepEqual(await ProductService.getCategories(), [{ id: '7', name: 'Laptop', slug: 'laptop' }]);
});

test('Brand filters survive URL pagination and are sent as separate encoded API parameters', async (t) => {
  const query = readCatalogQuery(new URLSearchParams('brands=Sony&brands=B%26O&brands=Sony&minPrice=0'));
  assert.deepEqual(query.brands, ['Sony', 'B&O']);
  const next = catalogSearchParams(query, { page: 2 });
  assert.deepEqual(next.getAll('brands'), ['Sony', 'B&O']);
  assert.equal(readCatalogQuery(next).page, 2);
  const fetch = mockResponse(t, result(2));
  await ProductService.search('', '', '0', '', 'newest', 2, { brands: query.brands });
  const request = new URL(fetch.mock.calls[0].arguments[0], 'http://localhost');
  assert.deepEqual(request.searchParams.getAll('brands'), ['Sony', 'B&O']);
});

test('Brand options come from the API and reject invalid data', async (t) => {
  const fetch = mockResponse(t, ['Apple', 'Samsung']);
  assert.deepEqual(await ProductService.getBrands(), ['Apple', 'Samsung']);
  assert.equal(fetch.mock.calls[0].arguments[0], '/api/products/brands');
  fetch.mock.mockImplementation(async () => Response.json(['Sony', null]));
  await assert.rejects(ProductService.getBrands(), ProductApiError);
});

test('Product details are loaded by slug and normalized from the API response', async (t) => {
  const fetch = mockResponse(t, {
    id: 8,
    slug: 'laptop-example',
    name: 'Laptop Example',
    price: 25000000,
    originalPrice: 28000000,
    stockQuantity: 3,
    image: '/images/first.jpg',
    thumbnail: '/images/thumbnail.jpg',
    images: ['/images/gallery.jpg'],
    description: '<p>Thông tin từ API</p>',
    specifications: { RAM: '16GB', Pin: '5000mAh' },
  });
  const product = await ProductService.getProductBySlug(' laptop-example ');
  assert.equal(fetch.mock.calls[0].arguments[0], '/api/products/slug/laptop-example');
  assert.equal(product.name, 'Laptop Example');
  assert.equal(product.price, 25000000);
  assert.equal(product.originalPrice, 28000000);
  assert.equal(product.stock, 3);
  assert.equal(product.image, '/images/first.jpg');
  assert.equal(product.description, '<p>Thông tin từ API</p>');
  assert.deepEqual(product.specifications, { RAM: '16GB', Pin: '5000mAh' });
});

test('Product detail uses the next available image field and treats only 404 as empty', async (t) => {
  const fetch = mockResponse(t, {
    id: 8, name: 'Laptop Example', price: 25000000,
    thumbnail: '/images/thumbnail.jpg', images: ['/images/gallery.jpg'],
  });
  assert.equal((await ProductService.getProductBySlug('8')).image, '/images/thumbnail.jpg');
  fetch.mock.mockImplementation(async () => Response.json({
    id: 8, name: 'Laptop Example', price: 25000000, images: ['/images/gallery.jpg'],
  }));
  assert.equal((await ProductService.getProductBySlug('8')).image, '/images/gallery.jpg');
  fetch.mock.mockImplementation(async () => Response.json({ message: 'Không tìm thấy sản phẩm.' }, { status: 404 }));
  assert.equal(await ProductService.getProductBySlug('missing'), null);
  fetch.mock.mockImplementation(async () => Response.json({ message: 'Lỗi máy chủ.' }, { status: 500 }));
  await assert.rejects(ProductService.getProductBySlug('8'), /Không thể tải dữ liệu sản phẩm/);
});

test('Invalid brand filters are rejected without sending requests', async (t) => {
  const fetch = mockResponse(t, result());
  for (const brands of [[''], ['a'.repeat(101)], Array(51).fill('Sony')]) {
    await assert.rejects(ProductService.search('', '', '', '', 'newest', 1, { brands }), /thương hiệu/);
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test('Invalid search values are rejected without sending a request', async (t) => {
  const fetch = mockResponse(t, result());
  await assert.rejects(ProductService.search('', '', 50, 10), /Giá thấp nhất/);
  await assert.rejects(ProductService.search('', '', '', '', 'unknown'), /sắp xếp/);
  await assert.rejects(ProductService.search('', '', '', '', 'newest', 0), /Số trang/);
  assert.equal(fetch.mock.callCount(), 0);
});

test('Malformed metadata, unpaged arrays and invalid products cannot appear as successful results', async (t) => {
  const invalid = [
    [], { items: [] }, { ...result(), totalCount: -1 }, { ...result(), pageSize: 24 },
    { ...result(), page: 2 }, { ...result(), items: [product(1)] },
    { ...result(), items: Array.from({ length: 12 }, () => product(1)) },
    { ...result(), items: [...result().items.slice(1), { ...product(99), price: '1000' }] },
    { ...result(), items: [...result().items.slice(1), { ...product(99), id: null }] },
  ];
  const fetch = mockResponse(t, null);
  for (const payload of invalid) {
    fetch.mock.mockImplementation(async () => Response.json(payload));
    await assert.rejects(ProductService.search(), ProductApiError);
  }
});

test('Invalid category data is rejected rather than mapping fake IDs', async (t) => {
  mockResponse(t, [{ name: 'Laptop', slug: 'laptop' }]);
  await assert.rejects(ProductService.getCategories(), ProductApiError);
});

test('HTTP validation errors preserve the server message', async (t) => {
  mockResponse(t, { message: 'Danh mục không tồn tại.' }, 400);
  await assert.rejects(ProductService.search(), /Danh mục không tồn tại/);
});

test('ASP.NET validation errors explain a rejected filter without exposing server errors', async (t) => {
  const fetch = mockResponse(t, { errors: { CategoryId: ['Danh mục chưa hợp lệ.'] } }, 400);
  await assert.rejects(ProductService.search(), /Danh mục chưa hợp lệ/);
  fetch.mock.mockImplementation(async () => Response.json({ errors: { Sql: ['Internal database details'] } }, { status: 500 }));
  await assert.rejects(ProductService.search(), /Không thể tải dữ liệu/);
});

test('Search rejects values outside the backend contract before sending an API request', async (t) => {
  const fetch = mockResponse(t, result());
  await assert.rejects(ProductService.search('a'.repeat(121)), /120/);
  for (const categoryId of ['cat/1', '-1', '0', '1.5', '9223372036854775808']) {
    await assert.rejects(ProductService.search('', categoryId), /Danh mục/);
  }
  await assert.rejects(ProductService.search('', '', '10000000000'), /9\.999\.999\.999/);
  await assert.rejects(ProductService.search('', '', '', '', 'newest', 2147483648), /Số trang/);
  assert.equal(fetch.mock.callCount(), 0);
});

test('Direct URL validation shares API limits and preserves bigint category IDs as strings', () => {
  const query = readCatalogQuery(new URLSearchParams('categoryId=9223372036854775807&minPrice=0&maxPrice=9999999999&page=2147483647'));
  assert.equal(validateCatalogQuery(query), '');
  assert.equal(catalogSearchParams(query).get('categoryId'), '9223372036854775807');
  assert.match(validateCatalogQuery({ ...query, keyword: 'a'.repeat(121) }), /120/);
  assert.match(validateCatalogQuery({ ...query, categoryId: 'abc' }), /Danh mục/);
  assert.match(validateCatalogQuery({ ...query, maxPrice: '10000000000' }), /9\.999\.999\.999/);
});

test('HTTP 500 and non-JSON responses show a useful error', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('<html>error</html>', { status: 500 }));
  await assert.rejects(ProductService.search(), /Không thể tải/);
  fetch.mock.mockImplementation(async () => new Response('<html>index</html>'));
  await assert.rejects(ProductService.search(), /đúng định dạng/);
});

test('Network failures do not fall back to mock products', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('offline'); });
  await assert.rejects(ProductService.search(), /Không thể kết nối/);
});

test('Timeouts and cancelled requests are distinct', async (t) => {
  const timeout = new AbortController();
  t.mock.method(AbortSignal, 'timeout', () => timeout.signal);
  t.mock.method(globalThis, 'fetch', async (_url, { signal }) => {
    await new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
  });
  const pending = ProductService.search();
  timeout.abort(new DOMException('timeout', 'TimeoutError'));
  await assert.rejects(pending, /quá nhiều thời gian/);
});

test('Caller cancellation propagates so a replaced search cannot update the page', async (t) => {
  t.mock.method(globalThis, 'fetch', async (_url, { signal }) => {
    await new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
  });
  const controller = new AbortController();
  const pending = ProductService.search('', '', '', '', 'newest', 1, { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
});

test('URL round trip keeps all filters on page navigation, including a zero price', () => {
  const query = readCatalogQuery(new URLSearchParams('q=tai+nghe&categoryId=7&minPrice=0&maxPrice=3000000&sort=price-desc&page=2'));
  const next = catalogSearchParams(query, { page: 3 });
  assert.deepEqual(Object.fromEntries(next), {
    keyword: 'tai nghe', categoryId: '7', minPrice: '0', maxPrice: '3000000', sort: 'price-desc', page: '3',
  });
  assert.deepEqual(readCatalogQuery(next), { ...query, page: 3 });
  assert.equal(catalogSearchParams(query, { page: 1 }).has('page'), false);
});

test('Existing category links resolve slug to the actual API ID without dropping other filters', () => {
  const query = readCatalogQuery(new URLSearchParams('danhMuc=laptop&q=Asus&minPrice=0'));
  assert.equal(query.categorySlug, 'laptop');
  const next = catalogSearchParams(query, { categoryId: '42', page: 2 });
  assert.equal(next.get('categoryId'), '42');
  assert.equal(next.has('danhMuc'), false);
  assert.equal(next.get('keyword'), 'Asus');
  assert.equal(next.get('minPrice'), '0');
});

test('Invalid URL pages and sort use safe defaults', () => {
  for (const page of ['-1', '0', '1.5', 'NaN', 'Infinity', '2147483648', '999999999999999999']) {
    const query = readCatalogQuery(new URLSearchParams({ page, sort: 'unsupported' }));
    assert.equal(query.page, 1);
    assert.equal(query.sort, 'newest');
  }
});

test('Price validation handles optional bounds, zero and invalid ranges', () => {
  for (const [min, max] of [['', ''], ['0', '0'], ['0', '500'], ['', '500'], ['500', '']]) {
    assert.equal(validatePriceRange(min, max), '');
  }
  for (const [min, max] of [['500', '100'], ['-1', ''], ['abc', '100'], ['', 'NaN'], ['1.5', ''], ['9999999999999999999', '']]) {
    assert.notEqual(validatePriceRange(min, max), '');
  }
});
