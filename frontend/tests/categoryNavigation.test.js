import assert from 'node:assert/strict';
import test from 'node:test';
import { loadCategoryBrands } from '../src/services/categoryNavigationApi.js';

test('Menu brands come from every page of the selected database category', async (t) => {
  const products = Array.from({ length: 14 }, (_, index) => ({
    id: index + 1, name: `Product ${index + 1}`, price: 100000,
    brand: index === 12 ? 'Brand on page 2' : index === 13 ? 'ACME' : index % 2 ? ' Acme ' : null,
  }));
  const fetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
    const params = new URL(url, 'http://localhost').searchParams;
    assert.equal(params.get('categoryId'), '91');
    assert.equal(params.has('keyword'), false);
    assert.equal(options.cache, 'no-store');
    const page = Number(params.get('page'));
    return Response.json({ items: products.slice((page - 1) * 12, page * 12), totalCount: products.length, page, pageSize: 12 });
  });
  assert.deepEqual(await loadCategoryBrands('91'), ['Acme', 'Brand on page 2']);
  assert.equal(fetch.mock.callCount(), 2);
});

test('Empty categories and products with no brand do not invent menu brands', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ items: [], totalCount: 0, page: 1, pageSize: 12 }));
  assert.deepEqual(await loadCategoryBrands('91'), []);
  fetch.mock.mockImplementation(async () => Response.json({
    items: [{ id: 1, name: 'No brand', price: 1000, brand: '  ' }], totalCount: 1, page: 1, pageSize: 12,
  }));
  assert.deepEqual(await loadCategoryBrands('91'), []);
});

test('A failed later page does not return an incomplete menu brand list', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    const page = Number(new URL(url, 'http://localhost').searchParams.get('page'));
    return page === 1 ? Response.json({
      items: Array.from({ length: 12 }, (_, index) => ({ id: index + 1, name: 'Product', price: 1000, brand: 'Acme' })),
      totalCount: 13, page, pageSize: 12,
    }) : Response.json({ message: 'Unavailable' }, { status: 500 });
  });
  await assert.rejects(loadCategoryBrands('91'), /Không thể tải/);
});

test('Changing categories can cancel pagination before the next page is fetched', async (t) => {
  const controller = new AbortController();
  const fetch = t.mock.method(globalThis, 'fetch', async () => {
    controller.abort();
    return Response.json({
      items: Array.from({ length: 12 }, (_, index) => ({ id: index + 1, name: 'Product', price: 1000, brand: 'Acme' })),
      totalCount: 13, page: 1, pageSize: 12,
    });
  });
  await assert.rejects(loadCategoryBrands('91', { signal: controller.signal }), { name: 'AbortError' });
  assert.equal(fetch.mock.callCount(), 1);
});
