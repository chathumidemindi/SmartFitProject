import { useEffect, useRef, useState } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct, toggleProductStatus } from '../../services/catalogService';

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const FIT_TYPE_OPTIONS = ['slim', 'regular', 'relaxed', 'oversized'];
const GARMENT_LENGTH_OPTIONS = ['crop', 'regular', 'long'];
const SLEEVE_TYPE_OPTIONS = ['sleeveless', 'short sleeve', 'half sleeve', 'long sleeve'];
const NECK_TYPE_OPTIONS = ['round neck', 'v neck', 'square neck', 'boat neck', 'high neck', 'collar'];
const PATTERN_OPTIONS = ['plain', 'printed', 'floral', 'striped', 'checked'];
const FABRIC_OPTIONS = ['cotton', 'linen', 'silk', 'satin', 'denim', 'rayon', 'polyester', 'chiffon', 'velvet', 'wool', 'jersey', 'leather', 'nylon', 'crepe', 'lace', 'Other'];
const STRETCH_OPTIONS = ['low', 'medium', 'high'];
const OCCASION_OPTIONS = ['casual', 'formal', 'office', 'party', 'traditional', 'sports'];
const SEASON_OPTIONS = ['summer', 'winter', 'spring', 'autumn', 'all season'];
const COLOR_OPTIONS = ['Black', 'White', 'Beige', 'Red', 'Blue', 'Green', 'Yellow', 'Brown', 'Grey', 'Pink', 'Purple', 'Orange', 'Navy'];

const defaultForm = {
  name: '',
  description: '',
  gender: 'unisex',
  category: '',
  subcategory: '',
  price: '',
  image: '',
  imageName: '',
  images: Array(10).fill(''),
  color: '',
  colors: [],
  secondaryColor: '',
  colorSizeStock: {},
  stock: '',
  availableSizes: [],
  styleTags: '',
  fitType: 'regular',
  garmentLength: 'regular',
  sleeveType: 'short sleeve',
  neckType: 'round neck',
  pattern: 'plain',
  fabric: 'cotton',
  customFabric: '',
  stretch: 'medium',
  occasion: 'casual',
  season: 'all season',
  status: 'active'
};

const AdminProducts = () => {
  const [mongoProducts, setMongoProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);
  const fileInputRef = useRef(null);

  const loadProductsFromApi = async () => {
    setLoading(true);
    try {
      const items = await getProducts({ includeInactive: true });
      setMongoProducts(items);
    } catch (err) {
      console.error('Failed to load products from MongoDB API:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProductsFromApi();
  }, []);

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleColorSizeStockChange = (color, size, value) => {
    setForm((prev) => {
      const newCSS = { ...(prev.colorSizeStock || {}) };
      if (!newCSS[color]) newCSS[color] = { XS: '', S: '', M: '', L: '', XL: '' };
      newCSS[color] = { ...newCSS[color], [size]: value };
      // Calculate total stock across all colors and sizes
      let total = 0;
      for (const c of Object.keys(newCSS)) {
        for (const s of Object.keys(newCSS[c])) {
          total += Math.round(Number(newCSS[c][s]) || 0);
        }
      }
      return { ...prev, colorSizeStock: newCSS, stock: total };
    });
  };

  const handleToggleArrayItem = (fieldName, item) => {
    setForm((prev) => {
      const array = prev[fieldName] || [];
      const hasItem = array.includes(item);
      if (hasItem) {
        return { ...prev, [fieldName]: array.filter((x) => x !== item) };
      }
      return { ...prev, [fieldName]: [...array, item] };
    });
  };

  const resetForm = () => {
    setForm({ ...defaultForm });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setEditingId(null);
  };

  const populateForEdit = (product) => {
    let loadedImages = Array(10).fill('');
    if (product.images && product.images.length > 0) {
      product.images.forEach((img, i) => {
        if (i < 10) loadedImages[i] = img || '';
      });
    } else if (product.image) {
      loadedImages[0] = product.image;
    }

    const loadedFabric = product.fabric || 'cotton';
    const isCustomFabric = !FABRIC_OPTIONS.includes(loadedFabric.toLowerCase()) && loadedFabric.toLowerCase() !== 'other';

    setForm({
      name: product.name || '',
      description: product.description || '',
      gender: product.gender || 'unisex',
      category: product.category || '',
      subcategory: product.subcategory || '',
      price: product.price || '',
      image: product.image || '',
      imageName: product.image ? product.image.split('/').pop() : '',
      images: loadedImages,
      color: product.color || '',
      colors: product.colors?.length > 0 ? product.colors : (product.color ? [product.color] : []),
      secondaryColor: product.secondaryColor || '',
      colorSizeStock: product.colorSizeStock || {},
      stock: product.stock || '',
      availableSizes: product.availableSizes || [],
      styleTags: product.styleTags ? product.styleTags.join(', ') : '',
      fitType: product.fitType || 'regular',
      garmentLength: product.garmentLength || 'regular',
      sleeveType: product.sleeveType || 'short sleeve',
      neckType: product.neckType || 'round neck',
      pattern: product.pattern || 'plain',
      fabric: isCustomFabric ? 'Other' : loadedFabric,
      customFabric: isCustomFabric ? loadedFabric : '',
      stretch: product.stretch || 'medium',
      occasion: product.occasion || 'casual',
      season: product.season || 'all season',
      status: product.status || 'active'
    });
    setEditingId(product.id || product._id);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImageSelect = (event, index) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1024;
        const MAX_HEIGHT = 1024;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        // Compress image to JPEG to drastically reduce base64 size
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);

        setForm((prev) => {
          const newImages = [...prev.images];
          newImages[index] = compressedDataUrl;
          return { ...prev, images: newImages, image: newImages[0] };
        });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (index) => {
    setForm((prev) => {
      const newImages = [...prev.images];
      newImages[index] = '';
      return { ...prev, images: newImages, image: newImages[0] || '' };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name || !form.price || !form.category) {
      return;
    }
    
    const styleTagsArray = form.styleTags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    const finalImages = form.images.filter(img => img !== '');
    if (finalImages.length < 1 || finalImages.length > 10) {
      alert('Please provide between 1 and 10 images.');
      return;
    }
    const finalFabric = form.fabric === 'Other' ? form.customFabric : form.fabric;

    const payload = {
      name: form.name,
      description: form.description,
      gender: form.gender,
      category: form.category,
      subcategory: form.subcategory,
      price: Math.round(Number(form.price)),
      images: finalImages,
      image: finalImages[0] || '',
      colors: form.colors,
      color: form.colors[0] || '',
      secondaryColor: form.secondaryColor,
      colorSizeStock: form.colorSizeStock,
      stock: Math.round(Number(form.stock)) || 0,
      availableSizes: form.availableSizes,
      styleTags: styleTagsArray,
      fitType: form.fitType,
      garmentLength: form.garmentLength,
      sleeveType: form.sleeveType,
      neckType: form.neckType,
      pattern: form.pattern,
      fabric: finalFabric,
      stretch: form.stretch,
      occasion: form.occasion,
      season: form.season,
      status: form.status,
    };

    // bodyTypesSuitable and recommendedSkinTones are NOT sent —
    // the backend auto-generates them from garment attributes.

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      await loadProductsFromApi();
      resetForm();
    } catch (err) {
      console.error('Failed to save product to MongoDB Atlas:', err);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await deleteProduct(id);
      await loadProductsFromApi();
    } catch (err) {
      console.error('Failed to delete product from MongoDB Atlas:', err);
    }
  };

  const handleToggleStatus = async (product) => {
    const id = product.id || product._id;
    const nextStatus = product.status === 'active' ? 'inactive' : 'active';
    try {
      await toggleProductStatus(id, nextStatus);
      await loadProductsFromApi();
    } catch (err) {
      console.error('Failed to toggle product status:', err);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Products Management</h2>
        <p>Manage unified product catalog schema for MongoDB Atlas.</p>
      </div>

      <div className="admin-panel">
        <header>
          <h3>{editingId ? 'Edit product' : 'Add product'}</h3>
          <p>Product data adheres to the unified schema and saves directly to MongoDB Atlas. Body type and skin tone recommendations are auto-generated from garment attributes.</p>
        </header>
        <form className="admin-form-grid" onSubmit={handleSubmit}>
          <label>
            Name
            <input name="name" type="text" value={form.name} onChange={handleFormChange} placeholder="Product name" required />
          </label>
          <label>
            Price (LKR)
            <input name="price" type="number" step="1" value={form.price} onChange={handleFormChange} placeholder="0" required />
          </label>
          {form.colors.length > 0 && (
            <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #ddd', paddingTop: '1rem', marginTop: '0.5rem' }}>
              <span style={{ display: 'block', fontWeight: 700, fontSize: '1rem', marginBottom: '0.75rem', color: '#333' }}>Inventory — Stock per Color &amp; Size</span>
              {form.colors.map((color) => (
                <div key={color} style={{ marginBottom: '1.25rem', padding: '1rem', background: '#fafafa', borderRadius: '8px', border: '1px solid #eee' }}>
                  <span style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: '#555', textTransform: 'capitalize' }}>{color}</span>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {['XS', 'S', 'M', 'L', 'XL'].map((size) => (
                      <label key={size} style={{ flex: '1', minWidth: '55px' }}>
                        {size}
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={form.colorSizeStock?.[color]?.[size] ?? ''}
                          onChange={(e) => handleColorSizeStockChange(color, size, e.target.value)}
                          placeholder="0"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <label style={{ marginTop: '0.5rem', display: 'inline-block' }}>
                Total Stock (Auto-calculated)
                <input type="number" value={form.stock} readOnly style={{ background: '#f0f0f0', cursor: 'not-allowed' }} />
              </label>
            </div>
          )}
          {form.colors.length === 0 && (
            <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #ddd', paddingTop: '1rem', marginTop: '0.5rem' }}>
              <span style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem', color: '#888', fontStyle: 'italic' }}>Select colors above to configure stock per color and size.</span>
            </div>
          )}
          <label style={{ gridColumn: '1 / -1' }}>
            Description
            <textarea name="description" value={form.description} onChange={handleFormChange} placeholder="Detailed product description..." rows={3} style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc' }} />
          </label>
          <label>
            Gender
            <select name="gender" value={form.gender} onChange={handleFormChange}>
              <option value="unisex">Unisex</option>
              <option value="women">Women</option>
              <option value="men">Men</option>
            </select>
          </label>
          <label>
            Category
            <input name="category" type="text" value={form.category} onChange={handleFormChange} placeholder="e.g. blouses, tops, outerwear" required />
          </label>
          <label>
            Subcategory
            <input name="subcategory" type="text" value={form.subcategory} onChange={handleFormChange} placeholder="e.g. casual-shirts" />
          </label>
          <div className="admin-size-grid" style={{ gridColumn: '1 / -1' }}>
            <span style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>Available Colors</span>
            <div className="admin-chip-group" role="group" aria-label="Available colors">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={form.colors.includes(c) ? 'admin-chip admin-chip--active' : 'admin-chip'}
                  onClick={() => handleToggleArrayItem('colors', c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <label>
            Secondary Color
            <input name="secondaryColor" type="text" value={form.secondaryColor} onChange={handleFormChange} placeholder="e.g. White (optional)" />
          </label>
          <label>
            Style Tags
            <input name="styleTags" type="text" value={form.styleTags} onChange={handleFormChange} placeholder="casual, formal, summer (comma separated)" />
          </label>

          {/* ── Garment Attributes ── */}
          <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #ddd', paddingTop: '1rem', marginTop: '0.5rem' }}>
            <span style={{ display: 'block', fontWeight: 700, fontSize: '1rem', marginBottom: '0.75rem', color: '#333' }}>Garment Attributes</span>
          </div>

          <label>
            Fit Type
            <select name="fitType" value={form.fitType} onChange={handleFormChange}>
              {FIT_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} style={{ textTransform: 'capitalize' }}>{opt}</option>
              ))}
            </select>
          </label>
          <label>
            Garment Length
            <select name="garmentLength" value={form.garmentLength} onChange={handleFormChange}>
              {GARMENT_LENGTH_OPTIONS.map((opt) => (
                <option key={opt} value={opt} style={{ textTransform: 'capitalize' }}>{opt}</option>
              ))}
            </select>
          </label>
          <label>
            Sleeve Type
            <select name="sleeveType" value={form.sleeveType} onChange={handleFormChange}>
              {SLEEVE_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} style={{ textTransform: 'capitalize' }}>{opt}</option>
              ))}
            </select>
          </label>
          <label>
            Neck Type
            <select name="neckType" value={form.neckType} onChange={handleFormChange}>
              {NECK_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} style={{ textTransform: 'capitalize' }}>{opt}</option>
              ))}
            </select>
          </label>
          <label>
            Pattern
            <select name="pattern" value={form.pattern} onChange={handleFormChange}>
              {PATTERN_OPTIONS.map((opt) => (
                <option key={opt} value={opt} style={{ textTransform: 'capitalize' }}>{opt}</option>
              ))}
            </select>
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ margin: 0 }}>
              Fabric
              <select name="fabric" value={form.fabric} onChange={handleFormChange}>
                {FABRIC_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} style={{ textTransform: 'capitalize' }}>{opt}</option>
                ))}
              </select>
            </label>
            {form.fabric === 'Other' && (
              <label style={{ margin: 0, marginTop: '0.5rem' }}>
                Custom Fabric
                <input name="customFabric" type="text" value={form.customFabric} onChange={handleFormChange} placeholder="e.g. Bamboo Blend" required />
              </label>
            )}
          </div>
          <label>
            Stretch
            <select name="stretch" value={form.stretch} onChange={handleFormChange}>
              {STRETCH_OPTIONS.map((opt) => (
                <option key={opt} value={opt} style={{ textTransform: 'capitalize' }}>{opt}</option>
              ))}
            </select>
          </label>
          <label>
            Occasion
            <select name="occasion" value={form.occasion} onChange={handleFormChange}>
              {OCCASION_OPTIONS.map((opt) => (
                <option key={opt} value={opt} style={{ textTransform: 'capitalize' }}>{opt}</option>
              ))}
            </select>
          </label>
          <label>
            Season
            <select name="season" value={form.season} onChange={handleFormChange}>
              {SEASON_OPTIONS.map((opt) => (
                <option key={opt} value={opt} style={{ textTransform: 'capitalize' }}>{opt}</option>
              ))}
            </select>
          </label>
          
          <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #ddd', paddingTop: '1rem', marginTop: '0.5rem' }}>
            <span style={{ display: 'block', fontWeight: 700, fontSize: '1rem', marginBottom: '0.75rem', color: '#333' }}>Product Images (Min 1, Max 10)</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              {Array.from({ length: 10 }, (_, i) => i).map(index => (
                <label key={index} className="admin-image-picker" style={{ gridColumn: 'auto' }}>
                  Image {index + 1}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageSelect(e, index)}
                  />
                  <span className="admin-field-note">
                    {form.images[index] ? 'Image selected.' : 'Choose an image.'}
                  </span>
                  {form.images[index] ? (
                    <div className="admin-image-preview" aria-label={`Selected product image ${index + 1} preview`}>
                      <img src={form.images[index]} alt={`Product image ${index + 1}`} />
                    </div>
                  ) : null}
                  {form.images[index] ? (
                    <button type="button" className="admin-image-remove" onClick={() => handleRemoveImage(index)}>
                      Remove image
                    </button>
                  ) : null}
                </label>
              ))}
            </div>
          </div>

          <div className="admin-size-grid" style={{ gridColumn: '1 / -1' }}>
            <span style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>Available Sizes</span>
            <div className="admin-chip-group" role="group" aria-label="Available sizes">
              {SIZE_OPTIONS.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={form.availableSizes.includes(size) ? 'admin-chip admin-chip--active' : 'admin-chip'}
                  onClick={() => handleToggleArrayItem('availableSizes', size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <label style={{ gridColumn: '1 / -1', borderTop: '1px solid #ddd', paddingTop: '1rem' }}>
            Status
            <select name="status" value={form.status} onChange={handleFormChange}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
          <div className="admin-form-actions" style={{ gridColumn: '1 / -1' }}>
            <button type="submit" className="btn-primary">
              {editingId ? 'Save changes' : 'Add product'}
            </button>
            {editingId ? (
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </div>

      <section className="admin-panel">
        <header>
          <h3>MongoDB Atlas Product Catalog</h3>
          <p>Live synchronized products from database.</p>
        </header>
        {loading ? (
          <div style={{ padding: '1.5rem', textAlign: 'center' }}>Loading products from MongoDB...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Image</th>
                  <th scope="col">Name</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Availability</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {mongoProducts.map((product) => (
                  <tr key={product.id || product._id}>
                    <td>
                      <div style={{ width: '48px', height: '48px', borderRadius: '10px', overflow: 'hidden', background: '#f5f0eb', border: '1px solid rgba(47, 36, 29, 0.08)' }}>
                        {((product.images && product.images.length > 0) ? product.images[0] : product.image) ? (
                          <img src={((product.images && product.images.length > 0) ? product.images[0] : product.image)} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: '#999' }}>📷</div>
                        )}
                      </div>
                    </td>
                    <td>
                      <strong style={{ color: '#2f241d', display: 'block' }}>{product.name}</strong>
                      <span style={{ fontSize: '0.8rem', color: '#8a6b52', textTransform: 'capitalize' }}>{product.gender || 'unisex'}</span>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{product.category}</td>
                    <td style={{ fontWeight: '600', color: '#c2601a' }}>LKR {Number(product.price).toLocaleString('en-LK')}</td>
                    <td>
                      <span style={{ fontSize: '0.85rem', color: (product.stock ?? 0) <= 5 ? '#d97706' : '#2f241d', fontWeight: '600' }}>
                        {product.stock ?? 0} in stock
                      </span>
                    </td>
                    <td>
                      <span className={(product.status || 'active') === 'active' ? 'admin-pill admin-pill--success' : 'admin-pill'}>
                        {product.status || 'active'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button type="button" className="admin-btn-action admin-btn-action--edit" onClick={() => populateForEdit(product)}>
                          Edit
                        </button>
                        <button type="button" className="admin-btn-action admin-btn-action--toggle" onClick={() => handleToggleStatus(product)}>
                          {(product.status || 'active') === 'active' ? 'Disable' : 'Enable'}
                        </button>
                        <button type="button" className="admin-btn-action admin-btn-action--delete" onClick={() => handleDeleteProduct(product.id || product._id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {mongoProducts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="admin-table-empty">
                      No products registered in MongoDB Atlas yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminProducts;
