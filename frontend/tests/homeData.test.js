import assert from 'node:assert/strict';
import test from 'node:test';
import { loadHomePage } from '../src/services/homeCatalogApi.js';
import { discountLabel, formatDiscountPercent, heroProducts } from '../src/services/productPresentation.js';

const product = (changes = {}) => ({
  id: 91, slug: 'database-laptop', name: 'Database laptop', price: 750, originalPrice: 1000,
  stockQuantity: 8, imagePath: '/uploads/products/database.jpg', categoryId: 42,
  categorySlug: 'laptop', categoryName: 'Laptop', sold: 7, rating: 4, reviewCount: 2,
  brand: 'Database Brand', ...changes,
});
const response = (changes = {}) => ({
  categories: [{ id: 42, name: 'Laptop', slug: 'laptop', totalCount: 1, products: [product()] }],
  discountedProducts: [product()], bestSellingProducts: [product()], newestProducts: [product()],
  brands: ['Database Brand'], maximumDiscountPercent: 25, ...changes,
});

test('Home uses one public API request and preserves all database statistics and canonical image/stock fields', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(response()));
  const home = await loadHomePage();
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(fetch.mock.calls[0].arguments[0], '/api/home');
  assert.equal(fetch.mock.calls[0].arguments[1].cache, 'no-store');
  const data = home.newestProducts[0];
  assert.equal(data.id, 91);
  assert.equal(data.stock, 8);
  assert.equal(data.image, '/uploads/products/database.jpg');
  assert.equal(data.price, 750);
  assert.equal(data.originalPrice, 1000);
  assert.equal(data.rating, 4);
  assert.equal(data.reviewCount, 2);
  assert.equal(data.sold, 7);
  assert.equal(data.brand, 'Database Brand');
  assert.equal(home.categories[0].id, '42');
  assert.deepEqual(home.brands, ['Database Brand']);
  assert.equal(home.maximumDiscountPercent, 25);
});

test('Zero database counts and no discount remain zero/absent rather than demo values', async (t) => {
  const plain = product({ price: 1000, originalPrice: null, sold: 0, reviewCount: 0, rating: null, imagePath: null });
  t.mock.method(globalThis, 'fetch', async () => Response.json(response({
    discountedProducts: [], bestSellingProducts: [], newestProducts: [plain], brands: [], maximumDiscountPercent: null,
  })));
  const home = await loadHomePage();
  assert.equal(home.newestProducts[0].sold, 0);
  assert.equal(home.newestProducts[0].reviewCount, 0);
  assert.equal(home.newestProducts[0].rating, undefined);
  assert.equal(home.newestProducts[0].originalPrice, undefined);
  assert.equal(home.newestProducts[0].image, '');
  assert.equal(home.maximumDiscountPercent, null);
  assert.deepEqual(home.discountedProducts, []);
  assert.deepEqual(home.bestSellingProducts, []);
});

test('Home empty and failed database responses never supply fixture products or brands', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(response({
    categories: [], newestProducts: [], discountedProducts: [], bestSellingProducts: [], brands: [], maximumDiscountPercent: null,
  })));
  assert.deepEqual((await loadHomePage()).newestProducts, []);
  fetch.mock.mockImplementation(async () => Response.json({ message: 'Database unavailable' }, { status: 500 }));
  await assert.rejects(loadHomePage(), /Không thể tải/);
  fetch.mock.mockImplementation(async () => Response.json({ categories: [] }));
  await assert.rejects(loadHomePage(), /định dạng/);
});

test('Featured groups preserve server ranking even when a product is absent from category previews', async (t) => {
  const oldest = product({ id: 5, name: 'Older best deal' });
  t.mock.method(globalThis, 'fetch', async () => Response.json(response({ discountedProducts: [oldest], bestSellingProducts: [oldest] })));
  const home = await loadHomePage();
  assert.equal(home.categories[0].products[0].id, 91);
  assert.equal(home.discountedProducts[0].id, 5);
  assert.equal(home.bestSellingProducts[0].id, 5);
});

test('Invalid homepage metadata, preview counts and brands are rejected', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(response({ brands: [null] })));
  await assert.rejects(loadHomePage(), /định dạng/);
  fetch.mock.mockImplementation(async () => Response.json(response({ maximumDiscountPercent: 150 })));
  await assert.rejects(loadHomePage(), /định dạng/);
  fetch.mock.mockImplementation(async () => Response.json(response({ categories: [null] })));
  await assert.rejects(loadHomePage(), /định dạng/);
  fetch.mock.mockImplementation(async () => Response.json(response({
    categories: [{ id: 42, name: 'Laptop', products: [], totalCount: 1 }],
  })));
  await assert.rejects(loadHomePage(), /định dạng/);
});

test('Discount labels are based on persisted prices, including no discount, tiny discounts and a free sale', () => {
  assert.equal(discountLabel(100, 75), '25%');
  assert.equal(discountLabel(100, 100), null);
  assert.equal(discountLabel(100, 110), null);
  assert.equal(discountLabel(100, 99.5), '<1%');
  assert.equal(discountLabel(100, 0), '100%');
  assert.equal(discountLabel(0, 0), null);
  assert.equal(formatDiscountPercent(null), null);
});

test('Hero products come only from database groups, are unique and prefer available images', () => {
  const a = product();
  const b = product({ id: 92, image: '' });
  const c = product({ id: 93, image: '/real.jpg' });
  const hero = heroProducts([{ ...a, image: '/sale.jpg' }], [a, b, c]);
  assert.deepEqual(hero.map(({ id }) => id), [91, 93, 92]);
  assert.deepEqual(heroProducts([], []), []);
});
