import { SKIN_TONES, BODY_TYPES } from '../data/avatars';

const GENDER_OPTIONS = [
	{ value: 'women', label: 'Female' },
	{ value: 'men', label: 'Male' },
];

const UserForm = ({ values, onChange }) => (
	<form className="user-form">
		<fieldset>
			<legend>Gender</legend>
			<div className="option-row">
				{GENDER_OPTIONS.map((option) => (
					<label key={option.value} className={values.gender === option.value ? 'option option--active' : 'option'}>
						<input
							type="radio"
							name="gender"
							value={option.value}
							checked={values.gender === option.value}
							onChange={(event) => onChange({ gender: event.target.value })}
						/>
						<span className="chip">{option.label}</span>
					</label>
				))}
			</div>
		</fieldset>

		<fieldset>
			<legend>Skin Tone</legend>
			<div className="option-row">
				{SKIN_TONES.map((tone) => (
					<label key={tone} className={values.skinTone === tone ? 'option option--active' : 'option'}>
						<input
							type="radio"
							name="skinTone"
							value={tone}
							checked={values.skinTone === tone}
							onChange={(event) => onChange({ skinTone: event.target.value })}
						/>
						<span className="chip">{tone}</span>
					</label>
				))}
			</div>
		</fieldset>

		<fieldset>
			<legend>Body Type</legend>
			<div className="option-row">
				{BODY_TYPES.map((type) => (
					<label key={type} className={values.bodyType === type ? 'option option--active' : 'option'}>
						<input
							type="radio"
							name="bodyType"
							value={type}
							checked={values.bodyType === type}
							onChange={(event) => onChange({ bodyType: event.target.value })}
						/>
						<span className="chip">{type}</span>
					</label>
				))}
			</div>
		</fieldset>

		<fieldset>
			<legend>Body Measurements</legend>
			<div className="measurement-grid">
				<label>
					Height (cm)
					<input
						type="number"
						min="120"
						max="220"
						value={values.height ?? ''}
						onChange={(event) => onChange({ height: event.target.value })}
						placeholder="170"
					/>
				</label>
				<label>
					Chest/Bust (cm)
					<input
						type="number"
						min="70"
						max="140"
						value={values.chest ?? ''}
						onChange={(event) => onChange({ chest: event.target.value })}
						placeholder="92"
					/>
				</label>
				<label>
					Waist (cm)
					<input
						type="number"
						min="60"
						max="130"
						value={values.waist ?? ''}
						onChange={(event) => onChange({ waist: event.target.value })}
						placeholder="74"
					/>
				</label>
				<label>
					Hips (cm)
					<input
						type="number"
						min="70"
						max="150"
						value={values.hips ?? ''}
						onChange={(event) => onChange({ hips: event.target.value })}
						placeholder="100"
					/>
				</label>
			</div>
		</fieldset>
	</form>
);

export default UserForm;
