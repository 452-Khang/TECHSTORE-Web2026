import assert from 'node:assert/strict';
import test from 'node:test';
import { getCartTotals } from '../src/services/cartTotals.js';

test('Cart matches the wireframe totals with TECH100', () => {
  const items = [{ price: 15990000, quantity: 1 }, { price: 1690000, quantity: 1 }];
  assert.deepEqual(getCartTotals(items, 'TECH100'), { count: 2, subtotal: 17680000, discount: 100000, shipping: 0, total: 17580000 });
});

test('Totals include all quantities and do not discount unknown coupons', () => {
  const items = [{ price: 21990000, quantity: 2 }, { price: 15990000, quantity: 1 }];
  assert.deepEqual(getCartTotals(items, 'INVALID'), { count: 3, subtotal: 59970000, discount: 0, shipping: 0, total: 59970000 });
});

test('Coupon cannot make an empty or low value cart negative', () => {
  assert.equal(getCartTotals([], 'TECH100').total, 0);
  assert.deepEqual(getCartTotals([{ price: 50000, quantity: 1 }], 'TECH100'), { count: 1, subtotal: 50000, discount: 50000, shipping: 0, total: 0 });
});
