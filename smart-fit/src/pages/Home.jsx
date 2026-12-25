import { Link } from 'react-router-dom';

const HomePage = () => (
  <>
    <section
      className="home-hero"
      aria-label="SmartFit homepage hero"
      style={{ backgroundImage: 'url(/images/homepage/smartfithomepage.avif)' }}
    >
      <div className="home-hero-overlay">
        <h1>Find Your Perfect Fit with SmartFit</h1>
        <p>
          Discover effortless styling with SmartFit&apos;s curated looks, virtual try-ons, and a serene shopping journey tailored for every wardrobe.
        </p>
      </div>
    </section>

    <section className="home-banners" aria-label="Primary departments">
      <Link to="/women" className="home-banner">
        <img
          src="/images/products/women/dresses/dress.jpg"
          alt="Women&apos;s collection"
          className="home-banner-image"
          loading="lazy"
        />
        <div className="home-banner-content">
          <h2 className="home-banner-title">Shop Women</h2>
          <span className="home-banner-cta">Explore</span>
        </div>
      </Link>
      <Link to="/men" className="home-banner">
        <img
          src="/images/products/men/shirts/shirtmen.jpg"
          alt="Men&apos;s collection"
          className="home-banner-image"
          loading="lazy"
        />
        <div className="home-banner-content">
          <h2 className="home-banner-title">Shop Men</h2>
          <span className="home-banner-cta">Explore</span>
        </div>
      </Link>
      <Link to="/unisex" className="home-banner">
        <img
          src="/images/products/unisex/unisexclothing.webp"
          alt="Unisex collection"
          className="home-banner-image"
          loading="lazy"
        />
        <div className="home-banner-content">
          <h2 className="home-banner-title">Shop Unisex</h2>
          <span className="home-banner-cta">Explore</span>
        </div>
      </Link>
    </section>

    {/* How SmartFit Works Section */}
    <section className="how-it-works-section" aria-label="How SmartFit Works">
      <h2>How SmartFit Works</h2>
      <div className="how-it-works-grid">
        <div className="how-it-works-card">
          <div className="how-it-works-card-icon">1</div>
          <h3>Create Your Body Profile</h3>
          <p>Enter your measurements and discover your body shape.</p>
        </div>
        <div className="how-it-works-card">
          <div className="how-it-works-card-icon">2</div>
          <h3>Find Your Perfect Fit</h3>
          <p>SmartFit analyzes your body profile and style preferences.</p>
        </div>
        <div className="how-it-works-card">
          <div className="how-it-works-card-icon">3</div>
          <h3>Get Personalized Recommendations</h3>
          <p>Discover clothing recommendations designed for your body.</p>
        </div>
      </div>
    </section>
  </>
);

export default HomePage;
