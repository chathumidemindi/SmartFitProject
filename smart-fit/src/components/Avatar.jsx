const Avatar = ({ avatar, overlayImage, overlayLabel, size = 'md' }) => {
	if (!avatar) {
		return (
			<div className={`avatar-frame avatar-frame--${size}`}>
				<div className="avatar-placeholder">Select traits to preview your look.</div>
			</div>
		);
	}

	return (
		<div className={`avatar-frame avatar-frame--${size}`}>
			<div className="avatar-canvas">
				{avatar.image ? (
					<img className="avatar-base" src={avatar.image} alt={avatar.label} />
				) : (
					<div className="avatar-base avatar-base--placeholder" aria-hidden="true" />
				)}
				{overlayImage ? (
					<img className="avatar-overlay" src={overlayImage} alt="Selected outfit preview" />
				) : overlayLabel ? (
					<div className="avatar-overlay avatar-overlay--fallback" aria-hidden="true">
						<span>{overlayLabel}</span>
					</div>
				) : null}
			</div>
			<span className="avatar-label">{avatar.label}</span>
		</div>
	);
};

export default Avatar;
