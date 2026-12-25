import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchClothes } from '../services/catalogService';

const DEFAULT_SUBCATEGORIES = [
  { slug: 't-shirts', name: 'T-Shirts', image: '/images/products/men/t-shirts/tshirtmen.jpg' },
  { slug: 'sweatshirts', name: 'Sweatshirts', image: '/images/products/men/shirts/shirtmen.jpg' },
  { slug: 'accessories', name: 'Accessories', image: '/images/homepage/smartfithomepage.avif' },
];

const UnisexPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClothes({ gender: 'unisex' })
      .then((items) => {
        const unisexItems = items.filter((p) => {
          const g = (p.gender || '').toLowerCase().trim();
          const isActive = (p.status || 'active') === 'active';
          return isActive && g === 'unisex';
        });
        setProducts(unisexItems);
      })
      .catch((err) => {
        console.error('Failed to load unisex products:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <section className="catalog">
      <header className="catalog-header">
        <h1>Unisex Collection</h1>
        <p>Explore personalized unisex edits powered by MongoDB. Select a category to view curated products.</p>
      </header>

      {loading ? (
        <div className="empty-state" style={{ padding: '2rem' }}>
          <p>Loading Unisex Collection from MongoDB...</p>
        </div>
      ) : (
        <div className="subcategory-grid">
          {DEFAULT_SUBCATEGORIES.map((subcategory) => {
            const count = products.filter(
              (p) => p.category === subcategory.slug || (p.category && subcategory.slug.includes(p.category))
            ).length;

            return (
              <Link key={subcategory.slug} to={`/unisex/${subcategory.slug}`} className="subcategory-card">
                <img
                  src={subcategory.image}
                  alt={`${subcategory.name} banner`}
                  className="subcategory-card-image"
                  loading="lazy"
                />
                <span className="subcategory-label">
                  {subcategory.name} {count > 0 ? `(${count})` : ''}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default UnisexPage;
