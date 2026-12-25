/**
 * SkinToneOverlay — reusable component that applies a skin-tone color
 * tint over its children (typically an avatar image) using a CSS
 * mix-blend-mode overlay.  The body-type silhouette remains unchanged;
 * only the perceived skin colour shifts.
 *
 * Props:
 *   skinTone  – string key ('very fair' | 'fair' | 'light' | 'light medium'
 *               | 'medium' | 'olive' | 'tan' | 'brown' | 'dark brown' | 'deep' | 'dark')
 *   children  – the avatar image / element to tint
 *   className – optional extra classes for the wrapper
 */

const SKIN_TONE_COLORS = {
	'very fair': '#FDEBD0',
	fair:        '#F8D5B5',
	light:       '#F8D5B5',
	'light medium': '#E8C29C',
	medium:      '#D9A066',
	olive:       '#C4944A',
	tan:         '#A86B3D',
	brown:       '#8B5A2B',
	'dark brown': '#6B3F24',
	deep:        '#6B3F24',
	dark:        '#6B3F24',
};

const resolveSkinToneColor = (skinTone) => {
	if (!skinTone) return null;
	const key = String(skinTone).trim().toLowerCase();
	return SKIN_TONE_COLORS[key] || null;
};

const SkinToneOverlay = ({ skinTone, children, className = '' }) => {
	const tintColor = resolveSkinToneColor(skinTone);

	return (
		<div
			className={`skin-tone-overlay-wrapper ${className}`.trim()}
			style={{ position: 'relative', display: 'inline-block' }}
		>
			{children}

			{tintColor && (
				<div
					className="skin-tone-overlay-tint"
					aria-hidden="true"
					style={{
						position: 'absolute',
						inset: 0,
						backgroundColor: tintColor,
						mixBlendMode: 'multiply',
						opacity: 0.45,
						borderRadius: 'inherit',
						pointerEvents: 'none',
						transition: 'background-color 0.35s ease, opacity 0.35s ease',
					}}
				/>
			)}
		</div>
	);
};

export { SKIN_TONE_COLORS, resolveSkinToneColor };
export default SkinToneOverlay;
