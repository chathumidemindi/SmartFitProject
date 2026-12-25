import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchClothingById, resolveImageUrl } from '../services/catalogService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const SIZE_GUIDE = [
  { size: 'XS', bust: '30-32"', waist: '22-24"', hip: '32-34"' },
  { size: 'S', bust: '32-34"', waist: '24-26"', hip: '34-36"' },
  { size: 'M', bust: '35-37"', waist: '27-29"', hip: '37-39"' },
  { size: 'L', bust: '38-40"', waist: '30-32"', hip: '40-42"' },
  { size: 'XL', bust: '41-43"', waist: '33-35"', hip: '43-45"' },
];

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { bodyProfile: savedProfile } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [activeProductImage, setActiveProductImage] = useState('');
  const [selectedColor, setSelectedColor] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchClothingById(id)
      .then((item) => {
        setProduct(item);

        console.log("Product images:", item.images);
        setActiveProductImage(resolveImageUrl((item.images && item.images[0]) || item.image));
        setSelectedColor((item.colors && item.colors[0]) || item.color || '');
      })
      .catch((err) => {
        console.error('Failed to fetch product details:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <section className="catalog">
        <div className="empty-state" style={{ padding: '3rem' }}>
          <p>Loading garment details from MongoDB...</p>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="catalog">
        <div className="empty-state">
          <h1>Item Not Found</h1>
          <p>The garment you are looking for is unavailable. Explore the latest collections instead.</p>
          <Link className="btn btn-primary" to="/">
            Back to Home
          </Link>
        </div>
      </section>
    );
  }


  const handleTryOn = () => {
    const pId = product.id || product._id;
    const tryOnData = {
      productId: pId,
      name: product.name,
      image: product.image,
      category: product.categoryName || product.category || 'Clothing'
    };
    localStorage.setItem('tryOnProduct', JSON.stringify(tryOnData));
    const colorQuery = product.color ? `&color=${encodeURIComponent(product.color)}` : '';
    navigate(`/try-on?productId=${encodeURIComponent(pId)}&size=${encodeURIComponent(selectedSize)}${colorQuery}`, {
      state: { fromProduct: { id: pId, size: selectedSize, color: product.color } },
    });
  };

  const handleAddToCart = () => {
    addItem({
      ...product,
      selectedSize,
      selectedColorName: selectedColor || '',
      selectedColorImage: activeProductImage,
    });
    navigate('/cart');
  };

  // Check stock for the selected color+size combination
  const getStockForSelection = () => {
    if (!selectedSize) return null;
    const css = product.colorSizeStock;
    if (css && typeof css === 'object' && Object.keys(css).length > 0) {
      // Color+size stock available
      const colorKey = selectedColor || Object.keys(css)[0] || '';
      if (css[colorKey] && css[colorKey][selectedSize] !== undefined) {
        return Math.round(Number(css[colorKey][selectedSize]) || 0);
      }
      return 0;
    }
    // Fallback for legacy products without colorSizeStock
    return Math.round(Number(product.stock) || 0);
  };

  const stockForSelection = getStockForSelection();
  const isSizeAvailable = selectedSize && stockForSelection !== null && stockForSelection > 0;
  const isAddDisabled = !selectedSize || !isSizeAvailable;

  const getStockStatusMessage = () => {
    if (!selectedSize) return null;
    return isSizeAvailable ? (
      <span style={{ color: '#22c55e', fontWeight: 600 }}>✓ In Stock</span>
    ) : (
      <span style={{ color: '#ef4444', fontWeight: 600 }}>✕ Out of Stock</span>
    );
  };

  return (
    <section className="product-detail">
      <div className="product-overview">
        <div className="product-media" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ flex: 1, borderRadius: '16px', overflow: 'hidden', background: '#f5f0eb' }}>
            {activeProductImage ? (
              <img src={activeProductImage} alt={product.name} style={{ width: '100%', height: 'auto', display: 'block' }} />
            ) : (
              <div className="product-placeholder" role="img" aria-label={`${product.name} placeholder image`} />
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: activeProductImage === resolveImageUrl(img) ? '2px solid #c2601a' : '2px solid transparent',
                    padding: 0,
                    cursor: 'pointer'
                  }}
                  onClick={() => setActiveProductImage(resolveImageUrl(img))}
                >
                  <img src={resolveImageUrl(img)} alt={`Thumbnail ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="product-info">
          <p className="product-category" style={{ textTransform: 'capitalize' }}>{product.gender} · {product.category}</p>
          <h1>{product.name}</h1>
          <p className="product-price">LKR {Number(product.price).toLocaleString('en-LK')}</p>
          <p className="product-description">{product.description}</p>

          {product.colors && product.colors.length > 0 ? (
            <div className="product-color-selector">
              <span className="product-color-label">Available Colors</span>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                {product.colors.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => { setSelectedColor(c); setSelectedSize(''); }}
                    style={{
                      padding: '0.4rem 0.8rem',
                      borderRadius: '8px',
                      background: selectedColor === c ? '#c2601a' : '#fff',
                      color: selectedColor === c ? '#fff' : '#5e3f2b',
                      border: '1px solid #c2601a',
                      cursor: 'pointer',
                      fontWeight: 500,
                      textTransform: 'capitalize'
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          ) : product.color ? (
            <div className="product-color-selector">
              <span className="product-color-label">Color: <strong style={{ textTransform: 'capitalize' }}>{product.color}</strong></span>
            </div>
          ) : null}

          <div className="product-size-selector">
            <span className="product-size-label">Select Size</span>
            <div className="product-size-options" role="group" aria-label="Select product size">
              {(product.availableSizes && product.availableSizes.length > 0 ? product.availableSizes : ['S', 'M', 'L']).map((size) => (
                <button
                  key={size}
                  type="button"
                  className={selectedSize === size ? 'size-pill size-pill--active' : 'size-pill'}
                  onClick={() => setSelectedSize(size)}
                  aria-pressed={selectedSize === size}
                >
                  {size}
                </button>
              ))}
            </div>
            {selectedSize && (
              <div style={{ marginTop: '1rem', fontSize: '1.1rem' }}>
                {getStockStatusMessage()}
              </div>
            )}
          </div>

          <div className="size-chart" aria-live="polite">
            <h2>Size Chart</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">Size</th>
                  <th scope="col">Bust/Chest</th>
                  <th scope="col">Waist</th>
                  <th scope="col">Hip</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE.map((row) => (
                  <tr key={row.size}>
                    <th scope="row">{row.size}</th>
                    <td>{row.bust}</td>
                    <td>{row.waist}</td>
                    <td>{row.hip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="product-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAddToCart}
              disabled={isAddDisabled}
            >
              Add to Cart
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleTryOn} disabled={isAddDisabled}>
              Try-On
            </button>
            {!savedProfile ? (
              <button
                type="button"
                className="btn btn-tertiary"
                onClick={() => navigate('/body-profile', { state: { redirectTo: `/product/${product.id || product._id}` } })}>
                Create Body Profile
              </button>
            ) : null}
          </div>
          <Link className="product-backlink" to={`/${product.gender === 'women' || product.gender === 'female' ? 'women' : product.gender === 'unisex' ? 'unisex' : 'men'}`}>
            Back to {product.gender === 'men' || product.gender === 'male' ? 'Men' : product.gender === 'unisex' ? 'Unisex' : 'Women'} Products
          </Link>
        </div>
      </div>

      <div className="product-related">
        {/* Why this suits you */}
        <h2>Why this suits you</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
          {product.recommendedSkinTones?.length > 0 && (
            <div style={{ background: '#fdfaf6', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(94,63,43,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <span style={{ color: savedProfile?.bodyProfile?.skinTone && product.recommendedSkinTones.includes(savedProfile.bodyProfile.skinTone) ? '#22c55e' : '#c2601a', fontSize: '1.2rem' }}>
                  {savedProfile?.bodyProfile?.skinTone && product.recommendedSkinTones.includes(savedProfile.bodyProfile.skinTone) ? '✓' : '✦'}
                </span>
                <strong style={{ fontSize: '1.1rem', color: '#3f2c22' }}>Skin Tone Match</strong>
              </div>
              <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.75rem' }}>Flattering colors for these skin tones:</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {product.recommendedSkinTones.map(t => <span key={t} style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', background: '#fff', border: '1px solid #eee', borderRadius: '8px', color: '#555', textTransform: 'capitalize' }}>{t}</span>)}
              </div>
            </div>
          )}

          {product.bodyTypesSuitable?.length > 0 && (
            <div style={{ background: '#fdfaf6', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(94,63,43,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <span style={{ color: savedProfile?.bodyProfile?.bodyType && product.bodyTypesSuitable.includes(savedProfile.bodyProfile.bodyType) ? '#22c55e' : '#c2601a', fontSize: '1.2rem' }}>
                  {savedProfile?.bodyProfile?.bodyType && product.bodyTypesSuitable.includes(savedProfile.bodyProfile.bodyType) ? '✓' : '✦'}
                </span>
                <strong style={{ fontSize: '1.1rem', color: '#3f2c22' }}>Body Shape Compatibility</strong>
              </div>
              <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.75rem' }}>Designed to complement:</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {product.bodyTypesSuitable.map(t => <span key={t} style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', background: '#fff', border: '1px solid #eee', borderRadius: '8px', color: '#555', textTransform: 'capitalize' }}>{t}</span>)}
              </div>
            </div>
          )}

          {product.styleTags?.length > 0 && (
            <div style={{ background: '#fdfaf6', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(94,63,43,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <span style={{ color: '#c2601a', fontSize: '1.2rem' }}>✦</span>
                <strong style={{ fontSize: '1.1rem', color: '#3f2c22' }}>Style & Occasion</strong>
              </div>
              <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.75rem' }}>Perfect for:</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {product.styleTags.map(tag => <span key={tag} style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', background: '#fff', border: '1px solid #eee', borderRadius: '8px', color: '#555', textTransform: 'capitalize' }}>{tag}</span>)}
              </div>
            </div>
          )}
        </div>

        {/* Task 1: Information Card */}
        <div style={{ marginTop: '2.5rem', background: '#fdfaf6', padding: '2rem', borderRadius: '16px', border: '1px solid rgba(194, 96, 26, 0.3)', textAlign: 'center', boxShadow: '0 8px 24px rgba(61,42,28,0.06)' }}>
          <h3 style={{ margin: '0 0 0.75rem 0', color: '#5e3f2b', fontSize: '1.4rem' }}>Not sure if this product suits you?</h3>
          <p style={{ margin: '0 0 1.5rem 0', color: '#6f5443', fontSize: '1rem', maxWidth: '600px', marginInline: 'auto', lineHeight: '1.5' }}>
            Create your SmartFit Body Profile to discover your body type and receive personalized clothing recommendations.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/body-profile', { state: { redirectTo: `/product/${product.id || product._id}` } })}
          >
            Check My Body Profile
          </button>
        </div>
      </div>
    </section>
  );
};

export default ProductPage;
