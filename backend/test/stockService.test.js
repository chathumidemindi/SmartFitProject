const test = require('node:test');
const assert = require('node:assert/strict');

const {
  computeTotalStock,
  normalizeOrderQuantity,
  reduceStockForProduct
} = require('../services/stockService');

test('computeTotalStock sums color and size quantities', () => {
  assert.equal(computeTotalStock({
    black: { S: 2, M: 3 },
    white: { S: 1, L: 4 }
  }), 10);
});

test('reduceStockForProduct decrements the requested color-size entry and total', () => {
  const product = {
    colorSizeStock: { black: { M: 5, L: 2 }, white: { M: 1 } },
    stock: 8
  };

  reduceStockForProduct(product, { color: 'black', size: 'M', quantity: 3 });

  assert.deepEqual(product.colorSizeStock, {
    black: { M: 2, L: 2 },
    white: { M: 1 }
  });
  assert.equal(product.stock, 5);
});

test('reduceStockForProduct clamps mapped stock and supports legacy aggregate stock', () => {
  const mappedProduct = {
    colorSizeStock: { blue: { S: 1 } },
    stock: 1
  };
  reduceStockForProduct(mappedProduct, { color: 'blue', size: 'S', quantity: 4 });
  assert.equal(mappedProduct.colorSizeStock.blue.S, 0);
  assert.equal(mappedProduct.stock, 0);

  const legacyProduct = { colorSizeStock: {}, stock: 3 };
  reduceStockForProduct(legacyProduct, { size: 'M', quantity: 5 });
  assert.equal(legacyProduct.stock, 0);
});

test('quantity defaults only when omitted and rejects invalid or excessive values', () => {
  assert.equal(normalizeOrderQuantity({}), 1);
  for (const quantity of [0, -1, 1.5, '2', NaN, Infinity, 101]) {
    assert.throws(() => normalizeOrderQuantity({ quantity }), /Quantity/);
  }
  assert.throws(() => reduceStockForProduct({ stock: 10 }, { quantity: 0 }), /Quantity/);
});
