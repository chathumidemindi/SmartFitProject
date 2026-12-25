const genders = ['male', 'female'];
const skinTones = ['light', 'medium', 'dark'];
const bodyTypes = ['slim', 'average', 'curvy'];

const normalizeSkinTone = (value) => {
	const normalized = String(value ?? '').trim().toLowerCase();
	if (normalized === 'fair') return 'light';
	if (normalized === 'tan' || normalized === 'deep') return 'dark';
	return normalized || 'medium';
};

const normalizeBodyType = (value) => {
	const normalized = String(value ?? '').trim().toLowerCase();
	if (normalized === 'small') return 'small';
	if (
		normalized === 'medium' ||
		normalized === 'balanced' ||
		normalized === 'average' ||
		normalized === 'trapezoid' ||
		normalized === 'hourglass'
	) {
		return 'average';
	}
	if (
		normalized === 'large' ||
		normalized === 'curvy' ||
		normalized === 'pear' ||
		normalized === 'apple' ||
		normalized === 'triangle' ||
		normalized === 'oval'
	) {
		return 'curvy';
	}
	if (
		normalized === 'sleek' ||
		normalized === 'slim' ||
		normalized === 'rectangle' ||
		normalized === 'invertedtriangle'
	) {
		return 'slim';
	}
	return 'average';
};

export const avatars = genders.flatMap((gender) =>
	skinTones.flatMap((skinTone) =>
		bodyTypes.map((bodyType) => ({
			id: `${gender}-${skinTone}-${bodyType}`,
			gender,
			skinTone,
			bodyType,
			label: `${skinTone.charAt(0).toUpperCase() + skinTone.slice(1)} skin · ${bodyType.charAt(0).toUpperCase() + bodyType.slice(1)}`,
			image: `/images/avatars/${gender}/${skinTone}-${bodyType}.png`,
		}))
	)
);

export const SKIN_TONES = skinTones;
export const BODY_TYPES = bodyTypes;
export const GENDERS = genders;

export const getAvatarByTraits = (gender, skinTone, bodyType) => {
	const normalizedGender = String(gender ?? '').trim().toLowerCase() === 'women' ? 'female' : String(gender ?? '').trim().toLowerCase() === 'men' ? 'male' : String(gender ?? '').trim().toLowerCase() || 'female';
	const normalizedSkinTone = normalizeSkinTone(skinTone);
	const normalizedBodyType = normalizeBodyType(bodyType);

	if (normalizedGender === 'female' && normalizedBodyType === 'small') {
		return {
			id: `female-${normalizedSkinTone || 'light'}-small`,
			gender: 'female',
			skinTone: normalizedSkinTone || 'light',
			bodyType: 'small',
			label: 'Small body profile',
			image: '/images/avatars/female/small.png',
		};
	}

	return avatars.find(
		(avatar) =>
			avatar.gender === normalizedGender &&
			avatar.skinTone === normalizedSkinTone &&
			avatar.bodyType === normalizedBodyType
	) || avatars.find(
		(avatar) => avatar.gender === normalizedGender
	);
};

/**
 * Maps a user's saved body-type string directly to the actual avatar image
 * stored under public/images/avatars/{gender}/{bodyType}.png.
 *
 * Unlike getAvatarByTraits (which normalises to slim/average/curvy buckets),
 * this function preserves the exact body-type name so the correct illustration
 * is loaded (e.g. hourglass.png, trapezoid.png).
 */
export const getBodyTypeAvatar = (gender, bodyType) => {
	const normalizedGender = (() => {
		const g = String(gender ?? '').trim().toLowerCase();
		if (g === 'women' || g === 'female') return 'female';
		if (g === 'men' || g === 'male') return 'male';
		return 'female';
	})();

	// Strip spaces & convert to lowercase so "Inverted Triangle" → "invertedtriangle"
	const normalizedBodyType = String(bodyType ?? '')
		.trim()
		.toLowerCase()
		.replace(/\s+/g, '');

	if (!normalizedBodyType) return null;

	// Construct a clean label for display
	const labelBodyType = bodyType
		? String(bodyType).trim().replace(/\b\w/g, (c) => c.toUpperCase())
		: 'Unknown';

	return {
		id: `${normalizedGender}-${normalizedBodyType}`,
		gender: normalizedGender,
		bodyType: normalizedBodyType,
		label: `${normalizedGender === 'female' ? 'Female' : 'Male'} · ${labelBodyType}`,
		image: `/images/avatars/${normalizedGender}/${normalizedBodyType}.png`,
	};
};
