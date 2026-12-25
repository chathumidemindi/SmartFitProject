import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchClothes } from '../services/catalogService';

const DEFAULT_SUBCATEGORIES = [
  { slug: 'crop-tops', name: 'Crop Tops', image: '/images/products/women/crop-tops/croptop.jpg' },
  { slug: 'dresses', name: 'Dresses', image: '/images/products/women/dresses/dress.jpg' },
  { slug: 'trousers', name: 'Trousers', image: '/images/products/women/trousers/pants.jpg' },
  { slug: 'blouses', name: 'Blouses', image: '/images/products/women/blouses/blouse.avif' },
];

const WomenPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClothes({ gender: 'women' })
      .then((items) => {

        const womenItems = items.filter((p) => {
          const g = (p.gender || '').toLowerCase().trim();
          const isActive = (p.status || 'active') === 'active';
          return isActive && (g === 'women' || g === 'female' || g === 'unisex');
        });
        setProducts(womenItems);
      })
      .catch((err) => {
        console.error('Failed to load women products:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <section className="catalog">
      <header className="catalog-header">
        <h1>Women&apos;s Collection</h1>
        <p>Explore personalized womenswear edits powered by MongoDB. Select a category to view curated products.</p>
      </header>

      {loading ? (
        <div className="empty-state" style={{ padding: '2rem' }}>
          <p>Loading Women&apos;s Collection from MongoDB...</p>
        </div>
      ) : (
        <div className="subcategory-grid">
          {DEFAULT_SUBCATEGORIES.map((subcategory) => {
            const count = products.filter(
              (p) => p.category === subcategory.slug || (p.category && subcategory.slug.includes(p.category))
            ).length;

            return (
              <Link key={subcategory.slug} to={`/women/${subcategory.slug}`} className="subcategory-card">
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

export default WomenPage;
