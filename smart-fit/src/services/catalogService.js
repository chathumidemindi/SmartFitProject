import { fetchJson, fetchProducts, resolveImageUrl } from './api';

export { resolveImageUrl };

/**
 * Standardize clothing document from MongoDB for frontend consumption
 */
export const normalizeProduct = (item) => {
  if (!item) return null;
  const id = item.id || item._id;
  
  // We strictly output the exact schema fields requested by the user
  return {
    id,
    _id: id,
    name: item.name || '',
    description: item.description || '',
    gender: (item.gender || 'unisex').toLowerCase().trim(),
    category: (item.category || '').toLowerCase().trim(),
    subcategory: (item.subcategory || '').toLowerCase().trim(),
    price: Math.round(Number(item.price) || 0),
    images: item.images || [],
    image: resolveImageUrl(item.image),
    colors: item.colors || [],
    color: item.color || '',
    secondaryColor: item.secondaryColor || '',
    availableSizes: item.availableSizes || ['S', 'M', 'L', 'XL'],
    recommendedSkinTones: item.recommendedSkinTones || [],
    bodyTypesSuitable: item.bodyTypesSuitable || [],
    styleTags: item.styleTags || [],
    fitType: item.fitType || 'regular',
    garmentLength: item.garmentLength || 'regular',
    sleeveType: item.sleeveType || 'short sleeve',
    neckType: item.neckType || 'round neck',
    pattern: item.pattern || 'plain',
    fabric: item.fabric || 'cotton',
    stretch: item.stretch || 'medium',
    occasion: item.occasion || 'casual',
    season: item.season || 'all season',
    colorSizeStock: item.colorSizeStock || {},
    stock: Math.round(Number(item.stock) || 0),
    status: item.status || 'active'
  };
};

/**
 * Fetch clothes list from backend GET /api/clothes
 */
export const fetchClothes = async (params = {}) => {
  const items = await fetchProducts(params);
  return items.map(normalizeProduct);
};

export const getProducts = fetchClothes;

/**
 * Create a new product in MongoDB Atlas via POST /api/clothes
 */
export const createProduct = async (productData) => {
  const res = await fetchJson('/clothes', {
    method: 'POST',
    body: JSON.stringify(productData),
  });
  return res.data ? normalizeProduct(res.data) : null;
};

/**
 * Update an existing product in MongoDB Atlas via PUT /api/clothes/:id
 */
export const updateProduct = async (id, productData) => {
  const res = await fetchJson(`/clothes/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(productData),
  });
  return res.data ? normalizeProduct(res.data) : null;
};

/**
 * Delete a product from MongoDB Atlas via DELETE /api/clothes/:id
 */
export const deleteProduct = async (id) => {
  const res = await fetchJson(`/clothes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return res;
};

/**
 * Toggle product active/inactive status in MongoDB Atlas
 */
export const toggleProductStatus = async (id, status = 'inactive') => {
  return updateProduct(id, { status });
};

/**
 * Fetch clothes by ID from backend GET /api/clothes/:id
 */
export const fetchClothingById = async (id) => {
  try {
    const all = await fetchClothes();
    const found = all.find(p => String(p.id) === String(id) || String(p._id) === String(id));
    if (found) return found;

    // Fallback search single item endpoint
    const singleEndpoint = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';
    const res = await fetch(`${singleEndpoint}/clothes/${encodeURIComponent(id)}`);
    if (res.ok) {
      const parsed = await res.json();
      return parsed.data ? normalizeProduct(parsed.data) : null;
    }
  } catch (err) {
    console.error('Failed to fetch clothing by ID:', err);
  }
  return null;
};
