import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyzeBodyType, saveBodyProfile } from '../services/api';
import ProgressBar from '../components/ProgressBar';
import { bodyTypeImages } from '../data/bodyTypeImages';

const FEMALE_BODY_TYPE_OPTIONS = [
  { value: 'Hourglass', label: 'Hourglass' },
  { value: 'Pear', label: 'Pear' },
  { value: 'Apple', label: 'Apple' },
  { value: 'Rectangle', label: 'Rectangle' },
  { value: 'Inverted Triangle', label: 'Inverted Triangle' },
  { value: 'Spoon', label: 'Spoon' },
  { value: 'Diamond', label: 'Diamond' },
  { value: 'Oval', label: 'Oval' },
  { value: 'Athletic', label: 'Athletic' },
  { value: 'Petite', label: 'Petite' },
];

const MALE_BODY_TYPE_OPTIONS = [
  { value: 'Rectangle', label: 'Rectangle' },
  { value: 'Trapezoid', label: 'Trapezoid' },
  { value: 'Inverted Triangle', label: 'Inverted Triangle' },
  { value: 'Triangle', label: 'Triangle' },
  { value: 'Oval', label: 'Oval' },
  { value: 'Athletic', label: 'Athletic' },
  { value: 'Slim', label: 'Slim' },
  { value: 'Broad', label: 'Broad' },
  { value: 'Stocky', label: 'Stocky' },
];

const SKIN_TONE_OPTIONS = [
  { value: 'very fair', label: 'Very Fair' },
  { value: 'fair', label: 'Fair' },
  { value: 'light', label: 'Light' },
  { value: 'light medium', label: 'Light Medium' },
  { value: 'medium', label: 'Medium' },
  { value: 'olive', label: 'Olive' },
  { value: 'tan', label: 'Tan' },
  { value: 'brown', label: 'Brown' },
  { value: 'dark brown', label: 'Dark Brown' },
  { value: 'deep', label: 'Deep' },
];

const BodyProfilePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, bodyProfile: existingProfile, updateBodyProfile } = useAuth();

  const [gender, setGender] = useState('female');
  const [knowsBodyType, setKnowsBodyType] = useState(false);
  const [manualBodyType, setManualBodyType] = useState('Hourglass');

  const [measurements, setMeasurements] = useState({
    height: '',
    weight: '',
    shoulderWidth: '',
    bust: '',
    waist: '',
    hip: ''
  });

  const [skinTone, setSkinTone] = useState('medium');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const [analyzedResult, setAnalyzedResult] = useState(null);
  const [analyzedBodyType, setAnalyzedBodyType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState(null);

  const currentBodyTypeOptions = gender === 'male' ? MALE_BODY_TYPE_OPTIONS : FEMALE_BODY_TYPE_OPTIONS;

  // Pre-fill state from logged-in user or saved body profile
  useEffect(() => {
    if (user) {
      setEmail(user.email || '');
      setName(user.name || '');
      if (user.gender) {
        setGender(user.gender.toLowerCase());
      }
    } else {
      setEmail(existingProfile?.email || 'user@example.com');
      setName(existingProfile?.name || 'SmartFit Member');
    }

    if (existingProfile?.gender) {
      setGender(existingProfile.gender.toLowerCase());
    }

    if (existingProfile?.bodyProfile) {
      const bp = existingProfile.bodyProfile;
      if (bp.gender && typeof bp.gender === 'string') {
        setGender(bp.gender.toLowerCase().trim());
      }
      if (bp.measurements) {
        setMeasurements({
          height: bp.measurements.height || '',
          weight: bp.measurements.weight || '',
          shoulderWidth: bp.measurements.shoulderWidth || '',
          bust: bp.measurements.bust || bp.measurements.chest || '',
          waist: bp.measurements.waist || '',
          hip: bp.measurements.hip || ''
        });
      }
      if (bp.bodyType && typeof bp.bodyType === 'string' && bp.bodyType.trim() !== '') {
        const cleanType = bp.bodyType.trim();
        const formatted = cleanType.charAt(0).toUpperCase() + cleanType.slice(1);
        setManualBodyType(formatted);
      }
      if (bp.skinTone && typeof bp.skinTone === 'string' && bp.skinTone.trim() !== '') {
        setSkinTone(bp.skinTone.toLowerCase().trim());
      }
    }
  }, [user, existingProfile]);

  // Adjust default manual body type when gender changes
  useEffect(() => {
    if (gender === 'male' && !MALE_BODY_TYPE_OPTIONS.some(o => o.value === manualBodyType)) {
      setManualBodyType('Trapezoid');
    } else if (gender === 'female' && !FEMALE_BODY_TYPE_OPTIONS.some(o => o.value === manualBodyType)) {
      setManualBodyType('Hourglass');
    }
  }, [gender, manualBodyType]);

  const handleMeasurementChange = (e) => {
    const { name: fieldName, value } = e.target;
    setMeasurements((prev) => ({ ...prev, [fieldName]: value }));
    setAnalyzedResult(null);
    setAnalyzedBodyType(null);
  };

  const handleAnalyze = async (e) => {
    e?.preventDefault();
    setError(null);

    if (knowsBodyType) {
      setAnalyzedResult({
        bodyType: manualBodyType,
        confidence: 100,
        method: 'manual'
      });
      setAnalyzedBodyType(manualBodyType);
      return;
    }

    // Validate measurements
    if (!measurements.bust || !measurements.waist || !measurements.hip) {
      setError(`Please provide ${gender === 'male' ? 'Chest' : 'Bust'}, Waist, and Hip measurements to calculate your body type.`);
      return;
    }

    setLoading(true);
    try {
      const numMeasurements = {
        height: Number(measurements.height) || 0,
        weight: Number(measurements.weight) || 0,
        shoulderWidth: Number(measurements.shoulderWidth) || 0,
        shoulder: Number(measurements.shoulderWidth) || 0,
        bust: Number(measurements.bust),
        chest: Number(measurements.bust),
        waist: Number(measurements.waist),
        hip: Number(measurements.hip)
      };

      const res = await analyzeBodyType(numMeasurements, gender, null);
      if (res.success && res.data && res.data.bodyType && typeof res.data.bodyType === 'string') {
        setAnalyzedResult({
          bodyType: res.data.bodyType,
          confidence: res.data.confidence || 100,
          ratios: res.data.ratios
        });
        setAnalyzedBodyType(res.data.bodyType);
      }
    } catch (err) {
      setError(err.message || 'Failed to analyze body type.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError(null);
    setSaveSuccess(false);

    let currentBodyType = analyzedResult?.bodyType;
    let currentConfidence = analyzedResult?.confidence || 100;

    if (knowsBodyType) {
      currentBodyType = manualBodyType;
      currentConfidence = 100;
    } else if (!currentBodyType) {
      if (!measurements.bust || !measurements.waist || !measurements.hip) {
        setError('Please enter your measurements or select your body type before saving.');
        return;
      }
      try {
        const numMeasurements = {
          height: Number(measurements.height) || 0,
          weight: Number(measurements.weight) || 0,
          shoulderWidth: Number(measurements.shoulderWidth) || 0,
          shoulder: Number(measurements.shoulderWidth) || 0,
          bust: Number(measurements.bust),
          chest: Number(measurements.bust),
          waist: Number(measurements.waist),
          hip: Number(measurements.hip)
        };
        const res = await analyzeBodyType(numMeasurements, gender, null);
        if (res.success && res.data) {
          currentBodyType = res.data.bodyType;
          currentConfidence = res.data.confidence;
          setAnalyzedResult({ bodyType: res.data.bodyType, confidence: res.data.confidence });
        }
      } catch (err) {
        setError(err.message || 'Analysis failed');
        return;
      }
    }

    setLoading(true);
    try {
      const cleanBodyType = typeof currentBodyType === 'string' ? currentBodyType.toLowerCase().replace(/\s+/g, '') : 'rectangle';
      const cleanSkinTone = typeof skinTone === 'string' ? skinTone.toLowerCase().trim() : 'medium';

      const payload = {
        name: name || 'SmartFit User',
        bodyProfile: {
          genderPreference: gender,
          measurements: {
            height: Number(measurements.height) || 0,
            weight: Number(measurements.weight) || 0,
            shoulderWidth: Number(measurements.shoulderWidth) || 0,
            bust: Number(measurements.bust) || 0,
            chest: Number(measurements.bust) || 0,
            waist: Number(measurements.waist) || 0,
            hip: Number(measurements.hip) || 0
          },
          bodyType: cleanBodyType,
          confidence: currentConfidence || 100,
          skinTone: cleanSkinTone
        }
      };

      const res = await saveBodyProfile(payload);
      if (res.success) {
        updateBodyProfile({
          name: payload.name,
          email: email || 'user@smartfit.com',
          gender,
          bodyProfile: {
            ...payload.bodyProfile,
            // UI-only values remain local; the backend accepts only the
            // persisted profile fields above.
            calculatedBodyType: analyzedResult?.method !== 'manual' && analyzedResult?.bodyType
              ? analyzedResult.bodyType.toLowerCase().replace(/\s+/g, '')
              : null,
            selectedBodyType: knowsBodyType ? manualBodyType.toLowerCase().replace(/\s+/g, '') : null,
            formattedBodyType: currentBodyType
          }
        });
        // Auto-redirect removed per user request

        setSaveSuccess(true);
      }
    } catch (err) {
      setError(err.message || 'Failed to save body profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="tryon-page" aria-labelledby="profile-title">
      <header className="tryon-header">
        <h1 id="profile-title">Find Your Perfect Fit</h1>
        <p>Create your body profile to receive personalized clothing recommendations.</p>
      </header>

      <div className="tryon-layout" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* User Info */}
            <div className="tryon-card">
              <section className="tryon-card-section" style={{ padding: 0, boxShadow: 'none' }}>
                <h3>Account Details</h3>
                <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.25rem', color: 'var(--color-text-secondary, #666)' }}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* Gender Selection & Skin Tone Card */}
            <div className="tryon-card">
              <section className="tryon-card-section" style={{ padding: 0, boxShadow: 'none' }}>
                <h3>Gender Selection</h3>
                <div className="pill-group" role="group" aria-label="Select gender">
                  <button
                    type="button"
                    className={gender === 'female' ? 'pill-option pill-option--active' : 'pill-option'}
                    onClick={() => setGender('female')}
                    aria-pressed={gender === 'female'}
                  >
                    Female
                  </button>
                  <button
                    type="button"
                    className={gender === 'male' ? 'pill-option pill-option--active' : 'pill-option'}
                    onClick={() => setGender('male')}
                    aria-pressed={gender === 'male'}
                  >
                    Male
                  </button>
                </div>
              </section>

              {/* Skin Tone Selector */}
              <section className="tryon-card-section" style={{ padding: 0, boxShadow: 'none' }}>
                <h3>Fashion Skin Tone</h3>
                <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.75rem' }}>
                  Select your skin tone classification for tailored color compatibility scoring.
                </p>
                <div className="tone-options" role="group" aria-label="Select skin tone">
                  {SKIN_TONE_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={skinTone === option.value ? 'tone-swatch tone-swatch--active' : 'tone-swatch'}
                      onClick={() => setSkinTone(option.value)}
                      aria-pressed={skinTone === option.value}
                    >
                      <span className={`tone-chip tone-chip--${option.value.replace(/\s+/g, '-')}`} aria-hidden="true" />
                      <span className="tone-label">{option.label}</span>
                    </button>
                  ))}
                </div>
              </section>
            </div>

            {/* Body Type Guide Card */}
            <div className="tryon-card">
              <section className="tryon-card-section" style={{ padding: 0, boxShadow: 'none' }}>
                <h3>Body Type Guide</h3>
                <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.75rem' }}>
                  Visual guide of {gender === 'male' ? 'men\'s' : 'women\'s'} body types to help you understand your fit.
                </p>
                <div className="body-type-guide-grid">
                  {(gender === 'male' ? MALE_BODY_TYPE_OPTIONS : FEMALE_BODY_TYPE_OPTIONS).map((opt) => (
                    <div key={opt.value} className="body-type-card">
                      {bodyTypeImages[gender]?.[opt.value] ? (
                        <img src={bodyTypeImages[gender][opt.value]} alt={`${opt.label} Body Type`} />
                      ) : null}
                      <span>{opt.label}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>



            {/* Body Type Method Card */}
            <div className="tryon-card">
              <section className="tryon-card-section" style={{ padding: 0, boxShadow: 'none' }}>
                <h3>Body Type Method</h3>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: '500' }}>
                  <input
                    type="checkbox"
                    checked={knowsBodyType}
                    onChange={(e) => {
                      setKnowsBodyType(e.target.checked);
                      if (e.target.checked) {
                        setAnalyzedResult({ bodyType: manualBodyType, confidence: 100 });
                        setAnalyzedBodyType(manualBodyType);
                      } else {
                        setAnalyzedResult(null);
                        setAnalyzedBodyType(null);
                      }
                    }}
                  />
                  I already know my body type
                </label>

                {knowsBodyType ? (
                  <div style={{ marginTop: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Select Body Type:</label>
                    <select
                      value={manualBodyType}
                      onChange={(e) => {
                        setManualBodyType(e.target.value);
                        setAnalyzedResult({ bodyType: e.target.value, confidence: 100 });
                        setAnalyzedBodyType(e.target.value);
                      }}
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc', background: '#fff' }}
                    >
                      {currentBodyTypeOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                ) : null}
              </section>

              {/* Measurements Section */}
              {!knowsBodyType ? (
                <section className="tryon-card-section" style={{ padding: 0, boxShadow: 'none' }}>
                  <h3>Physical Measurements (cm)</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem' }}>Height (cm)</label>
                      <input
                        type="number"
                        name="height"
                        value={measurements.height}
                        onChange={handleMeasurementChange}
                        placeholder="e.g. 175"
                        style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem' }}>Weight (kg)</label>
                      <input
                        type="number"
                        name="weight"
                        value={measurements.weight}
                        onChange={handleMeasurementChange}
                        placeholder="e.g. 70"
                        style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem' }}>Shoulder Width (cm)</label>
                      <input
                        type="number"
                        name="shoulderWidth"
                        value={measurements.shoulderWidth}
                        onChange={handleMeasurementChange}
                        placeholder="e.g. 44"
                        style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem' }}>{gender === 'male' ? 'Chest (cm) *' : 'Bust (cm) *'}</label>
                      <input
                        type="number"
                        name="bust"
                        required={!knowsBodyType}
                        value={measurements.bust}
                        onChange={handleMeasurementChange}
                        placeholder="e.g. 96"
                        style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem' }}>Waist (cm) *</label>
                      <input
                        type="number"
                        name="waist"
                        required={!knowsBodyType}
                        value={measurements.waist}
                        onChange={handleMeasurementChange}
                        placeholder="e.g. 80"
                        style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}
                      />
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'block', fontSize: '0.85rem' }}>Hip (cm) *</label>
                      <input
                        type="number"
                        name="hip"
                        required={!knowsBodyType}
                        value={measurements.hip}
                        onChange={handleMeasurementChange}
                        placeholder="e.g. 96"
                        style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleAnalyze}
                    disabled={loading}
                    style={{ marginTop: '1rem', width: '100%' }}
                  >
                    {loading ? 'Analyzing...' : 'Analyze Body Type'}
                  </button>
                </section>
              ) : null}

              {error ? (
                <div style={{ padding: '0.75rem', background: '#ffe6e6', color: '#c00', borderRadius: '8px', margin: '1rem 0' }}>
                  {error}
                </div>
              ) : null}

              {/* Action Buttons */}
              <div className="tryon-actions" style={{ marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                  {loading ? 'Saving Profile...' : 'Save Profile'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Results & Summary Section */}
        <div className="tryon-card">
          <section className="tryon-card-section">
            <h3>Body Analysis Results</h3>

            {analyzedResult ? (
              <div className="match-summary" style={{ background: '#f8f9fa', padding: '1.25rem', borderRadius: '8px' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.9rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Estimated Body Type ({gender})
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <h2 style={{ fontSize: '1.8rem', color: 'var(--color-brand-primary, #2b2b2b)', margin: '0 0 0.5rem 0' }}>
                        {analyzedResult?.bodyType && typeof analyzedResult.bodyType === 'string'
                          ? analyzedResult.bodyType.charAt(0).toUpperCase() + analyzedResult.bodyType.slice(1)
                          : 'Not Available'}
                      </h2>
                    </div>
                    {analyzedBodyType && (
                      <div className="result-body-type-image-container">
                        {bodyTypeImages[gender]?.[
                          (gender === 'male' ? MALE_BODY_TYPE_OPTIONS : FEMALE_BODY_TYPE_OPTIONS)
                            .find(o => o.value.toLowerCase() === analyzedBodyType.toLowerCase())?.value
                            || analyzedBodyType
                        ] ? (
                          <img 
                            src={bodyTypeImages[gender][
                              (gender === 'male' ? MALE_BODY_TYPE_OPTIONS : FEMALE_BODY_TYPE_OPTIONS)
                                .find(o => o.value.toLowerCase() === analyzedBodyType.toLowerCase())?.value
                                || analyzedBodyType
                            ]} 
                            alt="Detected Body Type"
                            className="result-body-type-img"
                          />
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>

                <div className="match-score" style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: '600' }}>Confidence Score</span>
                    <span className="match-score-value">{analyzedResult.confidence}%</span>
                  </div>
                  <ProgressBar value={analyzedResult.confidence} />
                </div>

                {analyzedResult.ratios ? (
                  <div style={{ fontSize: '0.85rem', color: '#555', borderTop: '1px solid #ddd', paddingTop: '0.75rem', marginTop: '0.75rem' }}>
                    <strong>Calculated Ratios:</strong>
                    <ul style={{ margin: '0.4rem 0 0 1.2rem', padding: 0 }}>
                      {analyzedResult.ratios.chestWaistRatio ? <li>Chest-to-Waist: {analyzedResult.ratios.chestWaistRatio}</li> : null}
                      {analyzedResult.ratios.waistBustRatio ? <li>Waist-to-Bust: {analyzedResult.ratios.waistBustRatio}</li> : null}
                      <li>Waist-to-Hip: {analyzedResult.ratios.waistHipRatio}</li>
                    </ul>
                  </div>
                ) : null}
                

              </div>
            ) : (
              <div className="empty-state" style={{ padding: '2rem 1rem' }}>
                <p style={{ color: '#777' }}>
                  Select gender, enter measurements, and click "Analyze Body Type" or select your body type to view your classification.
                </p>
              </div>
            )}
          </section>

          {saveSuccess ? (
            <section className="tryon-card-section" style={{ background: '#e6fffa', border: '1px solid #b2f5ea', borderRadius: '8px' }}>
              <h3 style={{ color: '#234e52', margin: 0 }}>✓ Profile Saved Successfully!</h3>
              <p style={{ color: '#2c7a7b', fontSize: '0.9rem', margin: '0.5rem 0 1rem 0' }}>
                Your gender preference, body profile, and skin tone are saved. Explore your personalized clothing recommendations now!
              </p>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" className="btn btn-primary" onClick={() => navigate('/recommendations', { state: { redirectTo: location.state?.redirectTo } })}>
                  See Recommendations
                </button>
                {location.state?.redirectTo ? (
                  <button type="button" className="btn btn-secondary" onClick={() => navigate(location.state.redirectTo)}>
                    Back To Product
                  </button>
                ) : (
                  <button type="button" className="btn btn-secondary" onClick={() => navigate('/women')}>
                    Shop Collection
                  </button>
                )}
                <button type="button" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #c2601a, #a84e12)', border: 'none' }} onClick={() => navigate('/try-on')}>
                  Start Try On
                </button>
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default BodyProfilePage;
