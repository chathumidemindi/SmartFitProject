import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchClothes, resolveImageUrl } from '../services/catalogService';

const formatSubcategoryTitle = (slug) => {
  if (!slug) return 'Collection';
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const CategoryProductsPage = ({ gender }) => {
  const { subcategory: slug } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchClothes({ gender })
      .then((items) => {
        // First filter strictly by gender to ensure Unisex section doesn't show men/women items
        // and Men/Women sections behave as they used to.
        const genderFiltered = items.filter(item => {
          const g = (item.gender || '').toLowerCase().trim();
          if (gender === 'unisex') {
            return g === 'unisex';
          }
          if (gender === 'men') {
            return g === 'men' || g === 'male' || g === 'unisex';
          }
          if (gender === 'women') {
            return g === 'women' || g === 'female' || g === 'unisex';
          }
          return true;
        });

        const filtered = genderFiltered.filter((item) => {
          const cat = (item.category || '').toLowerCase();
          const targetSlug = (slug || '').toLowerCase();
          // Filter strictly by category 
          return cat === targetSlug || targetSlug.includes(cat) || cat.includes(targetSlug);
        });

        // Filter strictly by category and ensure only active items
        const activeFiltered = filtered.filter(p => p.status !== 'inactive');
        
        // Fallback: if category filter yields 0, show all active gender products
        const activeItems = activeFiltered.length > 0 ? activeFiltered : genderFiltered.filter(p => p.status !== 'inactive');
        setProducts(activeItems);
      })
      .catch((err) => {
        console.error('Failed to load category products:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [gender, slug]);

  const categoryTitle = formatSubcategoryTitle(slug);

  return (
    <section className="catalog">
      <header className="catalog-header">
        <h1>{categoryTitle}</h1>
        <p>Explore curated garments fetched live from SmartFit MongoDB Atlas.</p>
      </header>

      {loading ? (
        <div className="empty-state" style={{ padding: '2rem' }}>
          <p>Loading garments from MongoDB...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <h1>Collection Empty</h1>
          <p>No products found for this section. Explore other collections.</p>
          <div className="hero-actions">
            <Link className="btn btn-secondary" to="/women">Shop Women</Link>
            <Link className="btn btn-secondary" to="/men">Shop Men</Link>
          </div>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => {
            const productPrimaryImage = (product.images && product.images.length > 0) ? product.images[0] : product.image;
            const displayImage = resolveImageUrl(productPrimaryImage);

            return (
              <article key={product.id || product._id} className="product-card">
                <div className={displayImage ? 'product-card-image product-card-image--filled' : 'product-card-image'}>
                  {displayImage ? <img src={displayImage} alt={product.name} loading="lazy" /> : null}
                </div>
                <div className="product-card-content">
                  <h3 style={{ marginBottom: '0.25rem' }}>{product.name}</h3>
                  <p className="product-card-price">
                    LKR {product.price.toLocaleString('en-LK')}
                  </p>
                  
                  {(() => {
                    const colors = product.colors?.length > 0 ? product.colors : (product.color ? [product.color] : []);
                    if (colors.length > 0) {
                      return (
                        <div className="product-color-row" aria-label="Product colors" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', marginBottom: '1rem', fontSize: '0.85rem', color: '#666', flexWrap: 'wrap' }}>
                          {colors.map((c, idx) => (
                            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <span 
                                className="color-swatch-dot" 
                                style={{ backgroundColor: c, border: '1px solid #ddd' }} 
                                title={c} 
                              />
                              <span style={{ textTransform: 'capitalize' }}>{c}</span>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return <div style={{ height: '32px' }} />;
                  })()}
                  
                  <div className="product-card-actions">
                    <Link className="btn btn-tertiary" to={`/product/${product.id || product._id}`}>
                      View
                    </Link>
                    <Link
                      className="btn btn-secondary"
                      to={`/try-on?productId=${encodeURIComponent(product.id || product._id)}`}
                      state={{ fromCategory: { slug, gender } }}
                    >
                      Try-On
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default CategoryProductsPage;
