import { fetchJson, fetchProducts } from './api';
import { normalizeProduct } from './catalogService';

/**
 * Fetch all clothes from MongoDB API
 * GET http://localhost:5000/api/clothes
 */
export const getAllClothes = async (params = {}) => {
  const items = await fetchProducts(params);
  return items.map(normalizeProduct);
};

/**
 * Create new cloth garment in MongoDB Atlas
 * POST http://localhost:5000/api/clothes
 */
export const createCloth = async (productData) => {
  const res = await fetchJson('/clothes', {
    method: 'POST',
    body: JSON.stringify(productData),
  });
  return res.item ? normalizeProduct(res.item) : res;
};

/**
 * Update cloth garment in MongoDB Atlas
 * PUT http://localhost:5000/api/clothes/:id
 */
export const updateCloth = async (id, productData) => {
  const res = await fetchJson(`/clothes/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(productData),
  });
  return res.item ? normalizeProduct(res.item) : res;
};

/**
 * Delete cloth garment from MongoDB Atlas
 * DELETE http://localhost:5000/api/clothes/:id
 */
export const deleteCloth = async (id) => {
  const res = await fetchJson(`/clothes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return res;
};
