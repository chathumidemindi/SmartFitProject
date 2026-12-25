import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { fetchClothingById, resolveImageUrl } from '../services/catalogService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProgressBar from '../components/ProgressBar';
import Avatar from '../components/Avatar';
import SkinToneOverlay from '../components/SkinToneOverlay';
import { getAvatarByTraits, getBodyTypeAvatar } from '../data/avatars';
import { getBackendRecommendations } from '../services/api';
import { useTryOnConfig } from '../context/AdminDataContext';
import { getRecommendationBreakdown } from '../utils/ruleEngine';

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL'];

const COLOR_NAME_TO_HEX = {
	black: '#000000',
	white: '#FFFFFF',
};

const resolveColorHex = (value) => {
	const normalized = String(value ?? '').trim();
	if (!normalized) return '';
	if (normalized.startsWith('#')) return normalized;
	return COLOR_NAME_TO_HEX[normalized.toLowerCase()] ?? normalized;
};

const normalizeColorOption = (color) => {
	if (typeof color === 'object' && color) {
		return {
			name: color.name ?? String(color.value ?? 'Color'),
			value: resolveColorHex(color.value),
			image: resolveImageUrl(color.image ?? ''),
		};
	}

	const normalized = String(color ?? '').trim();
	return {
		name: normalized,
		value: resolveColorHex(normalized),
		image: '',
	};
};

const SIZE_CHART = [
	{ size: 'S', bust: '32-34"', waist: '24-26"', hip: '34-36"' },
	{ size: 'M', bust: '35-37"', waist: '27-29"', hip: '37-39"' },
	{ size: 'L', bust: '38-40"', waist: '30-32"', hip: '40-42"' },
	{ size: 'XL', bust: '41-43"', waist: '33-35"', hip: '43-45"' },
];

const FEMALE_BODY_TYPES = [
	"hourglass",
	"pear",
	"rectangle",
	"apple",
	"invertedTriangle"
];

const MALE_BODY_TYPES = [
	"rectangle",
	"triangle",
	"invertedTriangle",
	"oval",
	"trapezoid"
];

const SKIN_TONE_OPTIONS = [
	{ value: 'fair', label: 'Fair' },
	{ value: 'light', label: 'Light' },
	{ value: 'medium', label: 'Medium' },
	{ value: 'tan', label: 'Tan' },
	{ value: 'deep', label: 'Deep' },
	{ value: 'dark', label: 'Dark' },
];

const formatBodyTypeLabel = (str) => {
	if (!str) return '';
	const lower = str.toLowerCase().replace(/\s+/g, '');
	if (lower === 'invertedtriangle') return 'Inverted Triangle';
	return str.charAt(0).toUpperCase() + str.slice(1);
};

const normalizeSize = (size) => {
	if (!size) return '';
	const legacyMap = {
		Small: 'S',
		Medium: 'M',
		Large: 'L',
		'Extra Large': 'XL',
		'Extra-Large': 'XL',
		XS: 'S',
	};
	return legacyMap[size] ?? size;
};

/* ──────────────────────────────────────────────────────────────────────────────
 * Helper: extract a clean body profile object from the savedProfile structure
 * stored in AuthContext / localStorage.
 * ────────────────────────────────────────────────────────────────────────────── */
const extractProfile = (savedProfile) => {
	if (!savedProfile) return null;

	const bp = savedProfile.bodyProfile || savedProfile;

	const gender = (
		bp.gender ||
		bp.genderPreference ||
		savedProfile.gender ||
		''
	).toLowerCase().trim();

	const bodyType = (
		bp.bodyType ||
		bp.formattedBodyType ||
		bp.calculatedBodyType ||
		bp.selectedBodyType ||
		''
	).trim();

	const skinTone = (
		bp.skinTone ||
		bp.skinTonePreference ||
		''
	).toLowerCase().trim();

	// Determine recommended size from measurements heuristic or profile
	const size = normalizeSize(
		bp.recommendedSize ||
		bp.size ||
		''
	);

	if (!gender && !bodyType) return null;

	return { gender, bodyType, skinTone, size };
};

const TryOnPage = () => {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const { addItem } = useCart();
	
	const tryOnProductStr = localStorage.getItem('tryOnProduct');
	const tryOnProduct = tryOnProductStr ? JSON.parse(tryOnProductStr) : null;
	const urlProductId = searchParams.get('productId');
	const productId = urlProductId || tryOnProduct?.productId;
	const { bodyProfile: savedProfile } = useAuth();

	const [selectedSize, setSelectedSize] = useState('');
	const [skinTone, setSkinTone] = useState('');
	const [bodyType, setBodyType] = useState('');
	const [selectedColor, setSelectedColor] = useState('');
	const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
	const [product, setProduct] = useState(null);
	const [loadingProduct, setLoadingProduct] = useState(true);
	const { tryOnByCategory } = useTryOnConfig();

	const [backendRec, setBackendRec] = useState(null);
	const [loadingRec, setLoadingRec] = useState(false);

	const initialSize = searchParams.get('size');
	const initialColor = searchParams.get('color');

	/* ── Task 1: Auto-read saved body profile ─────────────────────────────── */
	const userProfile = useMemo(() => extractProfile(savedProfile), [savedProfile]);
	const hasProfile = Boolean(userProfile && (userProfile.gender || userProfile.bodyType));

	// Pre-fill bodyType & skinTone from saved profile
	useEffect(() => {
		const bp = savedProfile?.bodyProfile || savedProfile;
		if (bp) {
			const rawSkinTone = bp.skinTone || bp.skinTonePreference;
			if (rawSkinTone && typeof rawSkinTone === 'string') {
				setSkinTone((prev) => prev || rawSkinTone.toLowerCase().trim());
			}
			const rawBodyType = bp.bodyType || bp.formattedBodyType;
			if (rawBodyType && typeof rawBodyType === 'string') {
				setBodyType((prev) => prev || rawBodyType.toLowerCase().trim());
			}
		}
	}, [savedProfile]);

	useEffect(() => {
		const normalizedSize = normalizeSize(initialSize);
		if (normalizedSize && SIZE_OPTIONS.includes(normalizedSize)) {
			setSelectedSize(normalizedSize);
		} else if (userProfile?.size && SIZE_OPTIONS.includes(userProfile.size)) {
			setSelectedSize((prev) => prev || userProfile.size);
		}
	}, [initialSize, userProfile]);

	// Fetch product details from MongoDB Atlas
	useEffect(() => {
		if (!productId) {
			setProduct(null);
			setLoadingProduct(false);
			return;
		}

		setLoadingProduct(true);
		fetchClothingById(productId)
			.then((item) => {
				setProduct(item);
			})
			.catch((err) => {
				console.error('Failed to fetch try-on garment:', err);
				setProduct(null);
			})
			.finally(() => {
				setLoadingProduct(false);
			});
	}, [productId]);

	const productColors = useMemo(() => {
		if (!product) return [];
		if (product.color) {
			return [{ name: product.color, value: resolveColorHex(product.color), image: resolveImageUrl((product.images && product.images.length > 0) ? product.images[0] : product.image) }];
		}
		return [];
	}, [product]);

	const selectedColorOption = useMemo(
		() => productColors.find((color) => color.value === selectedColor) ?? productColors[0] ?? null,
		[productColors, selectedColor]
	);

	// Convert product image URL cleanly: http://localhost:5000 + image path
	const activeGarmentImage = resolveImageUrl(selectedColorOption?.image || ((product?.images && product?.images.length > 0) ? product.images[0] : product?.image));

	useEffect(() => {
		if (productColors.length === 0) {
			setSelectedColor('');
			return;
		}
		if (initialColor && productColors.some((color) => color.value === initialColor)) {
			setSelectedColor(initialColor);
			return;
		}
		if (!productColors.some((color) => color.value === selectedColor)) {
			setSelectedColor(productColors[0].value);
		}
	}, [productColors, initialColor, selectedColor]);

	const tryOnEnabled = useMemo(() => {
		if (!product) return true;
		return tryOnByCategory[product.gender] !== false;
	}, [product, tryOnByCategory]);

	// Body type options based on product gender
	const bodyTypeOptions = useMemo(() => {
		if (!product) return [];
		const g = (product.gender || '').toLowerCase().trim();
		if (g === 'men' || g === 'male') {
			return MALE_BODY_TYPES.map(val => ({ value: val, label: formatBodyTypeLabel(val) }));
		}
		if (g === 'women' || g === 'female') {
			return FEMALE_BODY_TYPES.map(val => ({ value: val, label: formatBodyTypeLabel(val) }));
		}
		// Unisex -> show all
		const combined = Array.from(new Set([...MALE_BODY_TYPES, ...FEMALE_BODY_TYPES]));
		return combined.map(val => ({ value: val, label: formatBodyTypeLabel(val) }));
	}, [product]);

	const requiresColor = productColors.length > 0;
	const isSelectionComplete = Boolean(selectedSize && bodyType && skinTone && (!requiresColor || selectedColor));

	/* ── Task 2: Dynamic avatar selection from actual image files ──────────── */
	const avatarGender = useMemo(() => {
		// Prefer user's profile gender if available
		if (userProfile?.gender) {
			const g = userProfile.gender;
			if (g === 'women' || g === 'female') return 'female';
			if (g === 'men' || g === 'male') return 'male';
		}
		if (!product) return 'female';
		const rawProductGender = (product.gender || '').toLowerCase().trim();
		if (rawProductGender === 'women' || rawProductGender === 'female') {
			return 'female';
		}
		if (rawProductGender === 'men' || rawProductGender === 'male') {
			return 'male';
		}
		// Unisex -> resolve from user profile gender
		const userG = (
			savedProfile?.gender ||
			savedProfile?.bodyProfile?.gender ||
			savedProfile?.bodyProfile?.genderPreference ||
			'female'
		).toLowerCase().trim();

		return (userG === 'men' || userG === 'male') ? 'male' : 'female';
	}, [product, savedProfile, userProfile]);

	// Primary avatar: use body-type-specific image from /images/avatars/
	const bodyTypeAvatar = useMemo(() => {
		if (!bodyType) return null;
		return getBodyTypeAvatar(avatarGender, bodyType);
	}, [avatarGender, bodyType]);

	// Fallback avatar for the existing Avatar component
	const avatar = useMemo(() => {
		if (!product || !skinTone || !bodyType) return null;
		return getAvatarByTraits(avatarGender, skinTone, bodyType);
	}, [product, avatarGender, skinTone, bodyType]);

	// Fetch backend recommendations when size, bodyType, skinTone, or color are selected
	useEffect(() => {
		if (!isSelectionComplete || !product) {
			setBackendRec(null);
			return;
		}

		let isMounted = true;
		setLoadingRec(true);

		const payload = {
			bodyType,
			skinTone,
			size: selectedSize,
			productId: product.id || product._id,
			category: product.category,
			user: {
				size: selectedSize,
				bodyType,
				skinTone,
				gender: product.gender
			},
			clothing: {
				productId: product.id || product._id,
				category: product.category,
				color: selectedColorOption?.name || selectedColor || '',
				gender: product.gender
			}
		};

		// Do not use email as profile authority. Use an authenticated ID when
		// available; otherwise recommendations use the inline profile payload.
		const userId = savedProfile?._id || 'guest';

		getBackendRecommendations(userId, payload)
			.then((res) => {
				if (isMounted && res.success && res.recommendations?.length > 0) {
					const match = res.recommendations.find(r => r.product?.id === product.id || r.product?._id === product.id || r.product?.id === productId) || res.recommendations[0];
					setBackendRec(match);
				}
			})
			.catch((err) => {
				console.error('Error fetching backend recommendation:', err);
				// Fallback to local rule engine if API fails
				if (isMounted) {
					const fallbackRec = getRecommendationBreakdown(
						{ size: selectedSize, bodyShape: bodyType, skinTone },
						{ size: selectedSize, category: product.category, color: selectedColorOption?.name || selectedColor }
					);
					setBackendRec({
						score: fallbackRec.totalPercentage,
						breakdown: { 
							bodyScore: fallbackRec.bodyShape.percentage, 
							skinScore: fallbackRec.colorTone.percentage, 
							styleScore: fallbackRec.size.percentage 
						},
						reasons: ['Local recommendation engine applied.', 'Fits your body shape.', 'Color matches skin tone.']
					});
				}
			})
			.finally(() => {
				if (isMounted) setLoadingRec(false);
			});

		return () => {
			isMounted = false;
		};
	}, [selectedSize, bodyType, skinTone, selectedColor, selectedColorOption, product, productId, isSelectionComplete, savedProfile]);

	const matchScore = backendRec ? backendRec.score : null;
	const canShowMatch = Boolean(isSelectionComplete && matchScore !== null && tryOnEnabled);

	const breakdown = backendRec ? backendRec.breakdown : { bodyScore: 0, skinScore: 0, styleScore: 0 };
	const reasons = backendRec ? backendRec.reasons : [];

	const matchNarrative = useMemo(() => {
		if (!tryOnEnabled) {
			return 'Virtual try-on is temporarily disabled for this department.';
		}
		if (!canShowMatch || matchScore === null) {
			return requiresColor
				? 'Choose your size, profile, tone, and color to preview a tailored SmartFit match.'
				: 'Choose your size, profile, and tone to preview a tailored SmartFit match.';
		}
		if (matchScore >= 90) return 'Tailored perfectly for you. Expect an effortless drape and polish.';
		if (matchScore >= 75) return 'Strong alignment. This style should feel refined the moment you slip it on.';
		return 'A promising base. Style with your go-to accessories for a confident finish.';
	}, [canShowMatch, matchScore, tryOnEnabled, requiresColor]);

	const handleAddToCart = () => {
		if (!product || !isSelectionComplete || !tryOnEnabled) return;
		addItem({
			...product,
			selectedSize,
			selectedColorName: selectedColorOption?.name || '',
			selectedColorImage: activeGarmentImage,
			fitProfile: {
				skinTone,
				bodyType,
			},
		});
		navigate('/cart');
	};

	const toggleSizeChart = () => setIsSizeChartOpen((previous) => !previous);

	if (loadingProduct) {
		return (
			<section className="tryon-page">
				<div className="empty-state">
					<p>Loading try-on garment details from MongoDB...</p>
				</div>
			</section>
		);
	}

	if (!productId) {
		return (
			<section className="tryon-page">
				<div className="empty-state">
					<h1>No product selected</h1>
					<p>Please select a product first.</p>
					<div className="hero-actions">
						<button type="button" className="btn btn-primary" onClick={() => navigate(userProfile?.gender === 'male' ? '/men' : '/women')}>
							Choose a Product
						</button>
					</div>
				</div>
			</section>
		);
	}

	if (!product) {
		return (
			<section className="tryon-page">
				<div className="empty-state">
					<h1>Look Not Found</h1>
					<p>We could not locate that product for try-on. Explore the latest collections instead.</p>
					<div className="hero-actions">
						<button type="button" className="btn btn-secondary" onClick={() => navigate('/women')}>
							Shop Women
						</button>
						<button type="button" className="btn btn-tertiary" onClick={() => navigate('/men')}>
							Shop Men
						</button>
					</div>
				</div>
			</section>
		);
	}

	/* ── Task 5: No body profile state ────────────────────────────────────── */
	if (!hasProfile) {
		return (
			<section className="tryon-page" aria-labelledby="tryon-title">
				<header className="tryon-header">
					<h1 id="tryon-title">Virtual Try-On</h1>
					<p>Find your best fit before you buy.</p>
				</header>

				{/* Selected Product Summary */}
				<div className="tryon-selected-product-banner">
					<div className="tryon-selected-product-thumb">
						{activeGarmentImage ? (
							<img src={activeGarmentImage} alt={product.name} />
						) : (
							<div className="tryon-image-placeholder" />
						)}
					</div>
					<div className="tryon-selected-product-details">
						<span className="tryon-product-category">{product.categoryName} · {product.subcategoryName}</span>
						<h2>{product.name}</h2>
						<span className="tryon-item-price">LKR {product.price?.toLocaleString('en-LK')}</span>
					</div>
				</div>

				{/* No Profile Alert */}
				<div className="tryon-no-profile" role="alert">
					<div className="tryon-no-profile-icon" aria-hidden="true">
						<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
							<circle cx="12" cy="8" r="4" />
							<path d="M20 21a8 8 0 1 0-16 0" />
							<line x1="12" y1="12" x2="12" y2="16" />
						</svg>
					</div>
					<h2 className="tryon-no-profile-title">No Body Profile Found</h2>
					<p className="tryon-no-profile-text">
						Complete your Body Profile before using Virtual Try-On. We'll use your measurements to find the perfect avatar and fit recommendations.
					</p>
					<button
						type="button"
						className="btn btn-primary"
						onClick={() => navigate('/body-profile', {
							state: { redirectTo: `/try-on?productId=${productId}&size=${selectedSize}&color=${selectedColor}` }
						})}
					>
						Go to Body Profile
					</button>
				</div>

				{/* Keep navigation working */}
				<div className="tryon-actions">
					<button type="button" className="btn btn-secondary" onClick={() => navigate(`/product/${product.id}`)}>
						Back to Product
					</button>
					<button type="button" className="btn btn-secondary" onClick={() => navigate('/recommendations')}>
						Recommendations
					</button>
				</div>
			</section>
		);
	}

	/* ── Main Try-On UI (profile exists) ──────────────────────────────────── */
	return (
		<section className="tryon-page" aria-labelledby="tryon-title">
			<header className="tryon-header">
				<h1 id="tryon-title">Virtual Try-On</h1>
				<p>Find your best fit before you buy.</p>
			</header>

			{/* ── Task 3: Structured layout ─────────────────────────────────── */}
			<div className="tryon-enhanced-layout">

				{/* ── LEFT COLUMN: Product + Profile + Controls ──────────────── */}
				<div className="tryon-left-column">

					{/* Selected Product Card */}
					<div className="tryon-selected-product-banner">
						<div className="tryon-selected-product-thumb">
							{activeGarmentImage ? (
								<img src={activeGarmentImage} alt={`${product.name} preview`} />
							) : (
								<div className="tryon-image-placeholder" />
							)}
						</div>
						<div className="tryon-selected-product-details">
							<span className="tryon-product-category">{product.categoryName} · {product.subcategoryName}</span>
							<h2>{product.name}</h2>
							<span className="tryon-item-price">LKR {product.price?.toLocaleString('en-LK')}</span>
						</div>
					</div>

					{/* ── Task 6: Body Profile Summary Card ──────────────────── */}
					<div className="tryon-profile-summary">
						<h3 className="tryon-profile-summary-title">
							<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
								<circle cx="12" cy="8" r="4" />
								<path d="M20 21a8 8 0 1 0-16 0" />
							</svg>
							Your Body Profile
						</h3>
						<div className="tryon-profile-badges">
							<div className="tryon-profile-badge">
								<span className="tryon-profile-badge-label">Gender</span>
								<span className="tryon-profile-badge-value">{userProfile.gender === 'female' ? 'Female' : 'Male'}</span>
							</div>
							<div className="tryon-profile-badge">
								<span className="tryon-profile-badge-label">Body Type</span>
								<span className="tryon-profile-badge-value">{formatBodyTypeLabel(userProfile.bodyType)}</span>
							</div>
							<div className="tryon-profile-badge">
								<span className="tryon-profile-badge-label">Skin Tone</span>
								<span className="tryon-profile-badge-value">{userProfile.skinTone ? userProfile.skinTone.charAt(0).toUpperCase() + userProfile.skinTone.slice(1) : '—'}</span>
							</div>
							<div className="tryon-profile-badge">
								<span className="tryon-profile-badge-label">Recommended Size</span>
								<span className="tryon-profile-badge-value">{userProfile.size || selectedSize || '—'}</span>
							</div>
						</div>
					</div>

					{/* Options Card */}
					<div className="tryon-card" aria-label="Try-on options">
						<section className="tryon-card-section" aria-label="Select Size">
							{!tryOnEnabled ? (
								<div className="tryon-alert" role="status">
									Virtual try-on is currently unavailable for this category. You can still review product details below.
								</div>
							) : null}
							<div className="tryon-section-heading">
								<h3>Select Size</h3>
								<button type="button" className="size-chart-trigger" onClick={toggleSizeChart}>
									{isSizeChartOpen ? 'Hide Size Chart' : 'View Size Chart'}
								</button>
							</div>
							<div className="pill-group" role="group" aria-label="Select size">
								{SIZE_OPTIONS.map((size) => (
									<button
										key={size}
										type="button"
										className={selectedSize === size ? 'pill-option pill-option--active' : 'pill-option'}
										onClick={() => setSelectedSize(size)}
										aria-pressed={selectedSize === size}
									>
										{size}
									</button>
								))}
							</div>
							{isSizeChartOpen ? (
								<div className="tryon-size-chart" role="dialog" aria-modal="false" aria-label="Size chart">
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
											{SIZE_CHART.map((row) => (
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
							) : null}
						</section>

						<section className="tryon-card-section" aria-label="Choose Body Profile">
							<h3>Body Profile</h3>
							<div className="pill-group" role="group" aria-label="Select body profile">
								{bodyTypeOptions.map((option) => (
									<button
										key={option.value}
										type="button"
										className={bodyType === option.value ? 'pill-option pill-option--active' : 'pill-option'}
										onClick={() => setBodyType(option.value)}
										aria-pressed={bodyType === option.value}
									>
										{option.label}
									</button>
								))}
							</div>
						</section>

						{productColors.length > 0 ? (
							<section className="tryon-card-section" aria-label="Select Color">
								<h3>Color</h3>
								<div className="color-options" role="group" aria-label="Select color">
									{productColors.map((color) => (
										<button
											key={`${color.name}-${color.value}`}
											type="button"
											className={selectedColor === color.value ? 'color-swatch color-swatch--active' : 'color-swatch'}
											onClick={() => setSelectedColor(color.value)}
											aria-pressed={selectedColor === color.value}
										>
											<span className="color-swatch-dot" style={{ backgroundColor: color.value }} aria-hidden="true" />
											<span className="color-swatch-text">{color.name}</span>
										</button>
									))}
								</div>
							</section>
						) : null}

						<section className="tryon-card-section" aria-label="Select Skin Tone">
							<h3>Skin Tone</h3>
							<div className="tone-options" role="group" aria-label="Select skin tone">
								{SKIN_TONE_OPTIONS.map((option) => (
									<button
										key={option.value}
										type="button"
										className={skinTone === option.value ? 'tone-swatch tone-swatch--active' : 'tone-swatch'}
										onClick={() => setSkinTone(option.value)}
										aria-pressed={skinTone === option.value}
									>
										<span className={`tone-chip tone-chip--${option.value}`} aria-hidden="true" />
										<span className="tone-label">{option.label}</span>
									</button>
								))}
							</div>
						</section>

						{/* SmartFit Match Section */}
						<section className="tryon-card-section" aria-live="polite">
							<h3>SmartFit Match</h3>
							{loadingRec ? (
								<p className="match-placeholder">Calculating backend SmartFit match score...</p>
							) : canShowMatch ? (
								<div className="match-summary">
									<div className="match-score">
										<span className="match-score-value">{matchScore}%</span>
										<ProgressBar value={matchScore} />
									</div>
									<p className="match-narrative">{matchNarrative}</p>
									{breakdown ? (
										<ul className="match-breakdown">
											<li>Body compatibility: {breakdown.bodyScore}%</li>
											<li>Skin tone compatibility: {breakdown.skinScore}%</li>
											<li>Style preference: {breakdown.styleScore}%</li>
										</ul>
									) : null}
									{reasons.length > 0 ? (
										<ul className="match-highlights">
											{reasons.map((statement, idx) => (
												<li key={idx}>{statement.startsWith('✓') ? statement.slice(1).trim() : statement}</li>
											))}
										</ul>
									) : null}
								</div>
							) : (
								<p className="match-placeholder">{matchNarrative}</p>
							)}
						</section>
					</div>
				</div>

				{/* ── RIGHT COLUMN: Virtual Try-On Preview ────────────────────── */}
				{/* Task 7: Dedicated preview container for future clothing overlay */}
				<div className="tryon-right-column">
					<div className="tryon-preview-stage">
						<h3 className="tryon-preview-stage-title">Virtual Try-On Preview</h3>

						<div className="tryon-preview-split">
							{/* Avatar Panel — dedicated container for future overlay */}
							<div className="tryon-virtual-preview" data-overlay-ready="true">
								{bodyTypeAvatar ? (
									<div className="tryon-avatar-container">
										<SkinToneOverlay skinTone={skinTone} className="tryon-skin-tone-wrap">
											<img
												className="tryon-avatar-image"
												src={bodyTypeAvatar.image}
												alt={bodyTypeAvatar.label}
											/>
										</SkinToneOverlay>
										<span className="tryon-avatar-label">{bodyTypeAvatar.label}</span>
									</div>
								) : (
									<SkinToneOverlay skinTone={skinTone}>
										<Avatar
											avatar={avatar}
											overlayImage={activeGarmentImage}
											overlayLabel={product.name}
											size="lg"
										/>
									</SkinToneOverlay>
								)}
							</div>

							{/* Garment Panel */}
							<div className="tryon-garment-panel">
								<div className="tryon-image-frame">
									{activeGarmentImage ? (
										<img src={activeGarmentImage} alt={`${product.name} preview`} className="tryon-image" />
									) : (
										<div className="tryon-image-placeholder" aria-label={`${product.name} preview`} />
									)}
								</div>
								<div className="tryon-product-info">
									<span className="tryon-product-category">{product.categoryName} · {product.subcategoryName}</span>
									<h2>{product.name}</h2>
									<span className="tryon-item-price">LKR {product.price?.toLocaleString('en-LK')}</span>
								</div>
							</div>
						</div>
					</div>

					{/* ── Task 4: All navigation buttons ─────────────────────── */}
					{isSelectionComplete ? (
						<div className="tryon-actions-grid">
							<button type="button" className="btn btn-primary" onClick={handleAddToCart}>
								Add to Cart
							</button>
							<button
								type="button"
								className="btn btn-secondary"
								onClick={() => navigate(`/product/${product.id}`)}
							>
								Back to Product
							</button>
							<button
								type="button"
								className="btn btn-secondary"
								onClick={() => navigate('/recommendations')}
							>
								Recommendations
							</button>
							<button
								type="button"
								className="btn btn-secondary"
								onClick={() => navigate('/cart')}
							>
								Cart
							</button>
							<button
								type="button"
								className="btn btn-secondary"
								onClick={() => navigate('/checkout')}
							>
								Checkout
							</button>
						</div>
					) : (
						<div className="tryon-actions">
							<button
								type="button"
								className="btn btn-secondary"
								onClick={() => navigate(`/product/${product.id}`)}
							>
								Back to Product
							</button>
							<button
								type="button"
								className="btn btn-secondary"
								onClick={() => navigate('/recommendations')}
							>
								Recommendations
							</button>
							<button
								type="button"
								className="btn btn-secondary"
								onClick={() => navigate('/cart')}
							>
								Cart
							</button>
							<button
								type="button"
								className="btn btn-secondary"
								onClick={() => navigate('/checkout')}
							>
								Checkout
							</button>
						</div>
					)}
				</div>
			</div>
		</section>
	);
};

export default TryOnPage;
