import assert from 'node:assert/strict';
import test from 'node:test';
import { ProductApiError, ProductService } from '../src/services/ProductService.js';

test('Product details retain all four image paths for the gallery', async (t) => {
  const images = ['front', 'back', 'side', 'detail'].map((name) => `/images/products/${name}.jpg`);
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    id: 1, name: 'Laptop', slug: 'laptop', price: 1000, imagePath: images[0], images,
  }));
  const product = await ProductService.getProductBySlug('laptop');
  assert.deepEqual(product.images, images);
  assert.equal(product.image, images[0]);
});

test('Image paths are trimmed and deduplicated while preserving their order', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    id: 1, name: 'Laptop', price: 1000,
    images: [' /images/products/front.jpg ', '/images/products/back.jpg', '/images/products/front.jpg'],
  }));
  const product = await ProductService.getProductBySlug('laptop');
  assert.deepEqual(product.images, ['/images/products/front.jpg', '/images/products/back.jpg']);
  assert.equal(product.image, '/images/products/front.jpg');
});

test('Legacy single-image responses still load', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    id: 1, name: 'Laptop', price: 1000, imageUrl: '/images/products/front.jpg',
  }));
  const product = await ProductService.getProductBySlug('laptop');
  assert.equal(product.image, '/images/products/front.jpg');
  assert.deepEqual(product.images, []);
});

test('Malformed image lists are rejected before reaching the gallery', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch');
  for (const images of ['/images/products/front.jpg', [null], [{}], [' ']]) {
    fetch.mock.mockImplementation(async () => Response.json({ id: 1, name: 'Laptop', price: 1000, images }));
    await assert.rejects(ProductService.getProductBySlug('laptop'), ProductApiError);
  }
});

test('Database secondary images combine with the separate thumbnail on product details', async (t) => {
  const imagesUrl = ['back', 'side', 'detail'].map((name) => `/images/products/${name}.jpg`);
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    id: 1, name: 'Laptop', price: 1000, imagePath: '/images/products/front.jpg', imagesUrl,
  }));
  const product = await ProductService.getProductBySlug('laptop');
  assert.equal(product.image, '/images/products/front.jpg');
  assert.deepEqual(product.imagesUrl, imagesUrl);
  assert.deepEqual(product.images, imagesUrl);
});

test('Snake case images_url is accepted and invalid secondary lists are rejected', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({
    id: 1, name: 'Laptop', price: 1000, images_url: ['/images/products/back.jpg'],
  }));
  assert.deepEqual((await ProductService.getProductBySlug('laptop')).imagesUrl, ['/images/products/back.jpg']);
  for (const imagesUrl of ['[]', [null], [' '], ['a', 'b', 'c', 'd']]) {
    fetch.mock.mockImplementation(async () => Response.json({ id: 1, name: 'Laptop', price: 1000, imagesUrl }));
    await assert.rejects(ProductService.getProductBySlug('laptop'), ProductApiError);
  }
});
