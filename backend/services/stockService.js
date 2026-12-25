const computeTotalStock = (colorSizeStock) => {
  if (!colorSizeStock || typeof colorSizeStock !== 'object') return 0;

  let total = 0;
  for (const color of Object.keys(colorSizeStock)) {
    const sizes = colorSizeStock[color];
    if (sizes && typeof sizes === 'object') {
      for (const size of Object.keys(sizes)) {
        total += Math.round(Number(sizes[size]) || 0);
      }
    }
  }
  return total;
};

// R05 integration boundary: quantities are positive whole units. The API
// historically defaulted an omitted cart quantity to one, so that behavior is
// retained only when the quantity property is absent. Explicit invalid values
// are rejected before an order or payment session is created.
const MAX_ORDER_QUANTITY = 100;

const normalizeOrderQuantity = (item) => {
  if (!item || typeof item !== 'object') {
    throw new Error('Quantity must be a positive whole number.');
  }
  if (!Object.prototype.hasOwnProperty.call(item, 'quantity')) return 1;

  const quantity = item.quantity;
  if (typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1) {
    throw new Error('Quantity must be a positive whole number.');
  }
  if (quantity > MAX_ORDER_QUANTITY) {
    throw new Error(`Quantity must not exceed ${MAX_ORDER_QUANTITY}.`);
  }
  return quantity;
};

const reduceStockForProduct = (product, orderItem) => {
  const color = orderItem.color || '';
  const size = orderItem.size;
  const quantity = normalizeOrderQuantity(orderItem);
  const stockData = product.colorSizeStock;
  const hasStockMap = stockData && typeof stockData === 'object' && Object.keys(stockData).length > 0;

  if (hasStockMap) {
    if (color && stockData[color] && stockData[color][size] !== undefined) {
      const current = Number(stockData[color][size]) || 0;
      stockData[color][size] = Math.max(0, current - quantity);
    } else if (color && stockData[color]) {
      // Color exists but the requested size is not represented in the map.
      stockData[color][size] = 0;
    }
    product.colorSizeStock = stockData;
    product.stock = computeTotalStock(stockData);
    return product;
  }

  // Preserve support for legacy products that only have aggregate stock.
  product.stock = Math.max(0, (Number(product.stock) || 0) - quantity);
  return product;
};

module.exports = {
  MAX_ORDER_QUANTITY,
  computeTotalStock,
  normalizeOrderQuantity,
  reduceStockForProduct
};
