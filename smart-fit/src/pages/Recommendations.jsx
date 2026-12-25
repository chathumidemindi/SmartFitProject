import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRecommendations } from '../services/api';
import ProgressBar from '../components/ProgressBar';
import { useCart } from '../context/CartContext';

const RecommendationsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, bodyProfile: savedProfile } = useAuth();
  const { addItem } = useCart();

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const profile = savedProfile?.bodyProfile || user?.bodyProfile || null;
  const userGender = savedProfile?.gender || user?.gender || profile?.gender || profile?.genderPreference || 'female';

  const rawBodyType = profile?.bodyType || profile?.formattedBodyType;
  const cleanBodyType = typeof rawBodyType === 'string' ? rawBodyType.trim() : '';

  useEffect(() => {
    // If no body profile exists, stop loading and prompt user
    if (!profile || !cleanBodyType) {
      setLoading(false);
      setRecommendations([]);
      return;
    }

    const fetchRecs = async () => {
      setLoading(true);
      setError(null);
      try {
        // A stored profile may only be selected by a trusted authenticated ID.
        // Until authentication supplies one, use the inline guest profile.
        const userId = user?._id || savedProfile?._id || 'guest';
        const payload = {
          bodyType: cleanBodyType.toLowerCase(),
          skinTone: (typeof profile.skinTone === 'string' ? profile.skinTone.toLowerCase() : 'medium'),
          gender: userGender,
          genderPreference: userGender
        };

        console.log('[RecommendationsPage] Calling backend recommendations API for user:', userId, payload);
        const res = await getRecommendations(userId, payload);

        // The backend returns { success, data: { count, recommendations } }
        // fetchJson returns the full parsed JSON response
        if (res.success) {
          const recs = res.data?.recommendations || res.recommendations || [];
          console.log(`[RecommendationsPage] Received ${recs.length} recommendations`);
          setRecommendations(recs);
        } else {
          setRecommendations([]);
        }
      } catch (err) {
        console.error('[RecommendationsPage] Failed to fetch recommendations:', err);
        setError(err.message || 'Failed to fetch recommendations from backend server.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecs();
  }, [savedProfile, user, profile, userGender]);

  // Group recommendations by category
  const groupedRecommendations = recommendations.reduce((acc, rec) => {
    const category = rec.product.category || 'Other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(rec);
    return acc;
  }, {});
  
  // Sort categories alphabetically
  const categories = Object.keys(groupedRecommendations).sort();

  const handleTryOn = (product) => {
    const pId = product.id || product._id;
    const tryOnData = {
        productId: pId,
        name: product.name,
        image: (product.images && product.images.length > 0) ? product.images[0] : product.image,
        category: product.categoryName || product.category || 'Clothing'
    };
    localStorage.setItem('tryOnProduct', JSON.stringify(tryOnData));
    navigate(`/try-on?productId=${encodeURIComponent(pId)}`);
  };

  const handleViewProduct = (product) => {
    navigate(`/product/${product.id || product._id}`);
  };

  const handleAddToCart = (product) => {
    addItem({
      ...product,
      selectedSize: product.availableSizes?.[0] || 'M',
      selectedColorName: product.color || 'Default',
      selectedColorImage: (product.images && product.images.length > 0) ? product.images[0] : product.image
    });
    navigate('/cart');
  };

  return (
    <section className="tryon-page" style={{ padding: '2rem 1.5rem', background: 'transparent' }} aria-labelledby="recommendations-title">
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gap: '3rem' }}>
        
        {/* Task 3 & 4: Navigation Action Bar */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-start', flexWrap: 'wrap', marginBottom: '-1rem' }}>
          {location.state?.redirectTo && (
            <button 
              type="button" 
              className="btn btn-secondary" 
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#ffffff', borderColor: 'rgba(94,63,43,0.2)' }}
              onClick={() => navigate(location.state.redirectTo)}
            >
              <span>←</span> Return to Original Product
            </button>
          )}
          <button 
            type="button" 
            className="btn btn-tertiary" 
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#ffffff', borderColor: 'rgba(94,63,43,0.2)' }}
            onClick={() => navigate('/women')}
          >
            Continue Shopping
          </button>
        </div>

        {/* Header Section */}
        <header style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <h1 id="recommendations-title" style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', color: '#3f2c22', margin: '0 0 1rem 0' }}>
            Your Personalized Recommendations
          </h1>
          <p style={{ color: '#6f5443', fontSize: '1.1rem', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
            These recommendations are generated based on your body profile and SmartFit rule-based recommendation engine.
          </p>
        </header>

        {profile && profile.bodyType ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {/* Profile Summary Card */}
            <div className="tryon-card" style={{ padding: '1.75rem', background: '#ffffff', borderRadius: '20px', border: '1px solid rgba(94,63,43,0.1)', boxShadow: '0 12px 28px rgba(61,42,28,0.06)' }}>
              <h3 style={{ margin: '0 0 1.25rem 0', color: '#5e3f2b', fontSize: '1.2rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>
                👤 Profile Summary
              </h3>
              <div style={{ display: 'grid', gap: '1.1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#6f5443', fontSize: '0.95rem' }}>Gender</span>
                  <strong style={{ color: '#3f2c22', textTransform: 'capitalize' }}>{userGender || 'Female'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#6f5443', fontSize: '0.95rem' }}>Body Type</span>
                  <strong style={{ color: '#3f2c22', textTransform: 'capitalize' }}>{profile.formattedBodyType || profile.bodyType}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#6f5443', fontSize: '0.95rem' }}>Skin Tone</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className={`tone-chip tone-chip--${(profile.skinTone || 'medium').replace(/\s+/g, '-')}`} style={{ width: '16px', height: '16px' }} />
                    <strong style={{ color: '#3f2c22', textTransform: 'capitalize' }}>{profile.skinTone || 'Medium'}</strong>
                  </div>
                </div>
                {profile.categoryPreference && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#6f5443', fontSize: '0.95rem' }}>Category Pref.</span>
                    <strong style={{ color: '#3f2c22', textTransform: 'capitalize' }}>{profile.categoryPreference}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Recommendation Explanation */}
            <div className="tryon-card" style={{ padding: '1.75rem', background: '#ffffff', borderRadius: '20px', border: '1px solid rgba(94,63,43,0.1)', boxShadow: '0 12px 28px rgba(61,42,28,0.06)' }}>
              <h3 style={{ margin: '0 0 1.25rem 0', color: '#5e3f2b', fontSize: '1.2rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>
                ✨ Why these products?
              </h3>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: '1.1rem', color: '#4b362a' }}>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <span style={{ color: '#22c55e', fontWeight: 'bold', fontSize: '1.1rem' }}>✓</span>
                  <span style={{ fontSize: '0.95rem', lineHeight: 1.4 }}>Suitable for your detected body type</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <span style={{ color: '#22c55e', fontWeight: 'bold', fontSize: '1.1rem' }}>✓</span>
                  <span style={{ fontSize: '0.95rem', lineHeight: 1.4 }}>Complements your selected skin tone</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <span style={{ color: '#22c55e', fontWeight: 'bold', fontSize: '1.1rem' }}>✓</span>
                  <span style={{ fontSize: '0.95rem', lineHeight: 1.4 }}>Matches the selected clothing category</span>
                </li>
              </ul>
            </div>
          </div>
        ) : null}

        {loading ? (
          <div className="tryon-card" style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: '20px', background: '#fdfaf6' }}>
            <h2 style={{ color: '#5e3f2b' }}>Loading recommendations...</h2>
          </div>
        ) : !profile || !profile.bodyType ? (
          <div className="tryon-card" style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: '20px', background: '#fdfaf6' }}>
            <h2 style={{ color: '#5e3f2b', marginBottom: '1rem' }}>Complete your Body Profile before using Virtual Try-On</h2>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/body-profile')}>
              Create Body Profile
            </button>
          </div>
        ) : error ? (
          <div className="tryon-card" style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: '20px', background: '#fdfaf6' }}>
            <h2 style={{ color: '#c00', marginBottom: '1rem' }}>Notice</h2>
            <p style={{ color: '#c00', marginBottom: '2rem' }}>{error}</p>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/body-profile')}>
              Update Body Profile
            </button>
          </div>
        ) : recommendations.length === 0 ? (
          <div className="tryon-card" style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: '20px', background: '#fdfaf6' }}>
            <h2 style={{ color: '#5e3f2b', marginBottom: '1rem' }}>No matching products found for this category.</h2>
            <p style={{ color: '#6f5443', marginBottom: '2rem' }}>Try updating your body profile to see more results.</p>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/body-profile')}>
              Update Body Profile
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '3.5rem' }}>
            {categories.map((category) => (
              <section key={category} className="tryon-card" style={{ padding: '2.5rem', background: '#fdfaf6', borderRadius: '24px', border: '1px solid rgba(94,63,43,0.08)' }}>
                <header style={{ marginBottom: '2.5rem', borderBottom: '1px solid rgba(94,63,43,0.1)', paddingBottom: '1.25rem' }}>
                  <h2 style={{ textTransform: 'capitalize', margin: '0 0 0.5rem 0', color: '#3f2c22', fontSize: '2rem' }}>
                    {category}
                  </h2>
                  <p style={{ margin: 0, color: '#8a6b52', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: '600' }}>
                    Recommended for your body profile
                  </p>
                </header>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
                  {groupedRecommendations[category].map(({ product, score }) => (
                    <div key={product._id || product.id} style={{ display: 'flex', flexDirection: 'column', background: '#ffffff', borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(94,63,43,0.08)', boxShadow: '0 12px 24px rgba(61,42,28,0.04)', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 20px 36px rgba(61,42,28,0.1)'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(61,42,28,0.04)'; }}>
                      
                      {/* Product Image & Badge */}
                      <div style={{ position: 'relative', width: '100%', height: '320px', backgroundColor: '#f5f0eb' }}>
                        <img
                          src={(product.images && product.images.length > 0) ? product.images[0] : product.image}
                          alt={product.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div style={{
                          position: 'absolute',
                          top: '16px',
                          right: '16px',
                          background: 'rgba(255,255,255,0.95)',
                          backdropFilter: 'blur(4px)',
                          color: score >= 80 ? '#15803d' : score >= 60 ? '#b45309' : '#b91c1c',
                          padding: '6px 14px',
                          borderRadius: '999px',
                          fontWeight: '700',
                          fontSize: '0.9rem',
                          boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem'
                        }}>
                          <span style={{ fontSize: '1.1rem' }}>★</span> {score}% Match
                        </div>
                      </div>

                      {/* Product Details */}
                      <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                        
                        <div style={{ marginBottom: '1.25rem' }}>
                          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', color: '#3f2c22', lineHeight: 1.3 }}>{product.name}</h3>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <p style={{ fontWeight: '700', fontSize: '1.2rem', color: '#c2601a', margin: 0 }}>
                              LKR {Number(product.price).toLocaleString('en-LK')}
                            </p>
                            {(() => {
                              const colors = product.colors?.length > 0 ? product.colors : (product.color ? [product.color] : []);
                              if (colors.length > 0) {
                                return (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                                    {colors.map((c, idx) => (
                                      <span key={idx} style={{ fontSize: '0.9rem', color: '#6f5443', textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <span style={{ display: 'inline-block', width: '14px', height: '14px', borderRadius: '50%', background: c, border: '1px solid rgba(0,0,0,0.15)' }} title={c} />
                                        {c}
                                      </span>
                                    ))}
                                  </div>
                                );
                              }
                              return null;
                            })()}
                          </div>
                        </div>

                        {/* Match Progress */}
                        <div style={{ marginBottom: '1.75rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#6f5443', marginBottom: '0.5rem' }}>
                            <span>Recommendation Match</span>
                            <span style={{ fontWeight: '600' }}>{score}%</span>
                          </div>
                          <ProgressBar value={score} />
                        </div>

                        {/* Action Buttons */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: 'auto' }}>
                          <button type="button" className="btn btn-tertiary" onClick={() => handleViewProduct(product)} style={{ padding: '0.7rem', fontSize: '0.95rem' }}>
                            View
                          </button>
                          <button type="button" className="btn btn-primary" onClick={() => handleTryOn(product)} style={{ padding: '0.7rem', fontSize: '0.95rem' }}>
                            Try On
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default RecommendationsPage;
