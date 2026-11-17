import assert from 'node:assert/strict';
import test from 'node:test';
import { loadHomeCatalog, loadNewestHomeProducts } from '../src/services/homeCatalogApi.js';
import { catalogPathForHomeCategory, homeCategoryIcon, homeCategoryRole, isMainHomeCategory } from '../src/data/homeCatalog.js';

const categories = [
  { id: 42, name: 'Laptop', slug: 'laptop' },
  { id: 11, name: 'Điện thoại', slug: 'dien-thoai' },
  { id: 90, name: 'Lưu trữ', slug: 'luu-tru' },
];
const item = (id, name) => ({ id, name, price: 27990000, imageUrl: '/uploads/products/example.jpg' });
const paged = (items, totalCount = items.length) => ({ items, totalCount, page: 1, pageSize: 12 });

test('Newest products use the global newest query and preserve server order across categories', async (t) => {
  const signal = new AbortController().signal;
  const newest = [
    { ...item(90, 'Newest storage'), categoryId: 90, categorySlug: 'luu-tru', categoryName: 'Lưu trữ' },
    { ...item(11, 'New phone'), categoryId: 11, categorySlug: 'dien-thoai', categoryName: 'Điện thoại' },
    { ...item(42, 'New laptop'), categoryId: 42, categorySlug: 'laptop', categoryName: 'Laptop' },
  ];
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(paged(newest)));
  const result = await loadNewestHomeProducts({ signal });
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(fetch.mock.callCount(), 1);
  assert.deepEqual(Object.fromEntries(new URL(url, 'http://localhost').searchParams), {
    sort: 'newest', page: '1', pageSize: '12',
  });
  assert.ok(options.signal instanceof AbortSignal);
  assert.deepEqual(result.map((product) => product.id), [90, 11, 42]);
  assert.equal(result[0].categorySlug, 'luu-tru');
  assert.equal(result[0].categoryLabel, 'Lưu trữ');
});

test('Home requests each real category ID and keeps server prices, counts and missing images', async (t) => {
  const signal = new AbortController().signal;
  const fetch = t.mock.method(globalThis, 'fetch', async (url) => {
    const request = new URL(url, 'http://localhost');
    if (request.pathname === '/api/categories') return Response.json({ data: categories });
    const categoryId = request.searchParams.get('categoryId');
    return Response.json(paged(categoryId === '90' ? [] : [{
      ...item(Number(categoryId), `Database product ${categoryId}`),
      stock: 15, imageUrl: categoryId === '11' ? null : '/uploads/products/example.jpg',
    }]));
  });
  const groups = await loadHomeCatalog({ signal });
  assert.equal(fetch.mock.callCount(), 4);
  const searches = fetch.mock.calls.slice(1).map(({ arguments: [url, options] }) => {
    assert.ok(options.signal instanceof AbortSignal);
    return Object.fromEntries(new URL(url, 'http://localhost').searchParams);
  });
  assert.deepEqual(searches, ['42', '11', '90'].map((categoryId) => ({ sort: 'newest', page: '1', pageSize: '12', categoryId })));
  assert.equal(groups[0].products[0].name, 'Database product 42');
  assert.equal(groups[0].products[0].price, 27990000);
  assert.equal(groups[0].products[0].stock, 15);
  assert.equal(groups[0].products[0].categorySlug, 'laptop');
  assert.equal(groups[1].products[0].image, '');
  assert.equal(groups[1].products[0].slug, '11');
  assert.deepEqual(groups[2].products, []);
  assert.equal(groups[2].totalCount, 0);
  assert.equal(groups[0].products[0].sold, undefined);
  assert.equal(groups[0].products[0].originalPrice, undefined);
});

test('An empty database does not generate sample categories or products', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json([]));
  assert.deepEqual(await loadHomeCatalog(), []);
  assert.equal(fetch.mock.callCount(), 1);
});

test('A large category only requests its first page and preserves its total count', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async (url) => url.startsWith('/api/categories')
    ? Response.json([categories[0]])
    : Response.json(paged(Array.from({ length: 12 }, (_, index) => item(index + 1, `Product ${index + 1}`)), 70)));
  const [group] = await loadHomeCatalog();
  assert.equal(group.products.length, 12);
  assert.equal(group.totalCount, 70);
  assert.equal(fetch.mock.callCount(), 2);
  assert.equal(catalogPathForHomeCategory(group), '/san-pham?categoryId=42');
});

test('A missing public endpoint or failed product request never falls back to mock products', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 404 }));
  await assert.rejects(loadHomeCatalog(), /Không thể tải/);
  fetch.mock.mockImplementation(async (url) => url.startsWith('/api/categories')
    ? Response.json(categories) : Response.json({ message: 'unavailable' }, { status: 500 }));
  await assert.rejects(loadHomeCatalog(), /Không thể tải/);
});

test('Invalid category IDs stop home loading before product requests', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json([{ name: 'Laptop' }]));
  await assert.rejects(loadHomeCatalog(), /định dạng/);
  assert.equal(fetch.mock.callCount(), 1);
});

test('Cancelling home loading aborts in-flight product requests', async (t) => {
  const controller = new AbortController();
  let requestedProducts;
  const started = new Promise((resolve) => { requestedProducts = resolve; });
  t.mock.method(globalThis, 'fetch', async (url, { signal }) => {
    if (url.startsWith('/api/categories')) return Response.json([categories[0]]);
    requestedProducts();
    return new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
  });
  const pending = loadHomeCatalog({ signal: controller.signal });
  await started;
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
});

test('Other products include all categories except laptop and phone, including actual storage slugs', () => {
  assert.deepEqual(categories.filter(isMainHomeCategory).map(({ id }) => id), [42, 11]);
  assert.deepEqual(categories.filter((category) => !isMainHomeCategory(category)).map(({ id }) => id), [90]);
  assert.equal(homeCategoryIcon(categories[2]), 'o-cung');
  assert.equal(homeCategoryRole({ id: '42', name: 'Điện thoại', slug: '42' }), 'dien-thoai');
  assert.equal(homeCategoryIcon({ id: '70', name: 'Danh mục mới' }), 'products');
});
