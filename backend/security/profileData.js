const { VALID_BODY_TYPES } = require('../services/bodyTypeService');
const { isValidSkinTone } = require('../services/skinToneService');

const MEASUREMENT_FIELDS = [
  'height',
  'weight',
  'shoulderWidth',
  'shoulder',
  'bust',
  'chest',
  'waist',
  'hip'
];

const BODY_PROFILE_FIELDS = [
  'genderPreference',
  'measurements',
  'bodyType',
  'confidence',
  'skinTone'
];

// These legacy aliases are retained only so existing profile-form clients can migrate.
// Account identifiers and account/security fields are deliberately not included.
const PROFILE_UPDATE_FIELDS = [
  'name',
  'bodyProfile',
  'manualBodyType',
  'measurements',
  'skinTone',
  'genderPreference',
  'gender'
];

class ProfileValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ProfileValidationError';
    this.statusCode = 400;
  }
}

const isPlainObject = (value) => (
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value)
);

const rejectUnknownFields = (value, allowedFields, label) => {
  const unknownFields = Object.keys(value).filter((field) => !allowedFields.includes(field));
  if (unknownFields.length > 0) {
    throw new ProfileValidationError(
      `Unknown or protected ${label} field(s): ${unknownFields.join(', ')}`
    );
  }
};

const validateObject = (value, label) => {
  if (!isPlainObject(value)) {
    throw new ProfileValidationError(`${label} must be an object.`);
  }
};

const validateString = (value, field) => {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ProfileValidationError(`${field} must be a non-empty string.`);
  }
  return value.trim();
};

const validateMeasurements = (measurements) => {
  validateObject(measurements, 'measurements');
  rejectUnknownFields(measurements, MEASUREMENT_FIELDS, 'measurement');

  const normalized = {};
  for (const field of Object.keys(measurements)) {
    const value = measurements[field];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw new ProfileValidationError(`${field} must be a non-negative finite number.`);
    }
    normalized[field] = value;
  }
  return normalized;
};

const validateBodyProfile = (bodyProfile = {}) => {
  validateObject(bodyProfile, 'bodyProfile');
  rejectUnknownFields(bodyProfile, BODY_PROFILE_FIELDS, 'bodyProfile');

  const normalized = {};
  if (bodyProfile.genderPreference !== undefined) {
    const genderPreference = validateString(bodyProfile.genderPreference, 'genderPreference').toLowerCase();
    if (!['male', 'female', 'unisex'].includes(genderPreference)) {
      throw new ProfileValidationError('genderPreference must be male, female, or unisex.');
    }
    normalized.genderPreference = genderPreference;
  }

  if (bodyProfile.measurements !== undefined) {
    normalized.measurements = validateMeasurements(bodyProfile.measurements);
  }

  if (bodyProfile.bodyType !== undefined) {
    const bodyType = validateString(bodyProfile.bodyType, 'bodyType');
    if (!VALID_BODY_TYPES.includes(bodyType)) {
      throw new ProfileValidationError(`Unsupported bodyType '${bodyType}'.`);
    }
    normalized.bodyType = bodyType;
  }

  if (bodyProfile.confidence !== undefined) {
    if (
      typeof bodyProfile.confidence !== 'number' ||
      !Number.isFinite(bodyProfile.confidence) ||
      bodyProfile.confidence < 0 ||
      bodyProfile.confidence > 100
    ) {
      throw new ProfileValidationError('confidence must be a number between 0 and 100.');
    }
    normalized.confidence = bodyProfile.confidence;
  }

  if (bodyProfile.skinTone !== undefined) {
    const skinTone = validateString(bodyProfile.skinTone, 'skinTone').toLowerCase();
    if (!isValidSkinTone(skinTone)) {
      throw new ProfileValidationError(`Unsupported skinTone '${skinTone}'.`);
    }
    normalized.skinTone = skinTone;
  }

  return normalized;
};

const validateProfileUpdateInput = (input = {}) => {
  validateObject(input, 'profile update');
  rejectUnknownFields(input, PROFILE_UPDATE_FIELDS, 'profile update');

  const normalized = {};
  if (input.name !== undefined) {
    normalized.name = validateString(input.name, 'name');
  }

  const legacyProfile = {};
  if (input.measurements !== undefined) legacyProfile.measurements = input.measurements;
  if (input.skinTone !== undefined) legacyProfile.skinTone = input.skinTone;
  if (input.genderPreference !== undefined) legacyProfile.genderPreference = input.genderPreference;
  if (input.gender !== undefined && input.genderPreference === undefined) {
    legacyProfile.genderPreference = input.gender;
  }

  const nestedProfile = input.bodyProfile === undefined
    ? {}
    : validateBodyProfile(input.bodyProfile);
  const validatedLegacyProfile = validateBodyProfile(legacyProfile);
  normalized.bodyProfile = { ...validatedLegacyProfile, ...nestedProfile };

  if (input.manualBodyType !== undefined) {
    const manualBodyType = validateString(input.manualBodyType, 'manualBodyType');
    if (!VALID_BODY_TYPES.includes(manualBodyType)) {
      throw new ProfileValidationError(`Unsupported manualBodyType '${manualBodyType}'.`);
    }
    normalized.manualBodyType = manualBodyType;
  }

  return normalized;
};

const toPlainObject = (value) => {
  if (value && typeof value.toObject === 'function') return value.toObject();
  return value || {};
};

const safeBodyProfile = (bodyProfile) => {
  if (!isPlainObject(bodyProfile)) return null;

  const safeProfile = {};
  for (const field of BODY_PROFILE_FIELDS) {
    if (bodyProfile[field] !== undefined) safeProfile[field] = bodyProfile[field];
  }

  if (safeProfile.measurements) {
    const safeMeasurements = {};
    for (const field of MEASUREMENT_FIELDS) {
      if (safeProfile.measurements[field] !== undefined) {
        safeMeasurements[field] = safeProfile.measurements[field];
      }
    }
    safeProfile.measurements = safeMeasurements;
  }

  return safeProfile;
};

// Public profile representation. Deliberately excludes password, role, phone,
// timestamps, and any future account/security fields added to the User model.
const toSafeUserResponse = (user) => {
  const plainUser = toPlainObject(user);
  return {
    _id: plainUser._id,
    name: plainUser.name,
    email: plainUser.email,
    bodyProfile: safeBodyProfile(plainUser.bodyProfile)
  };
};

// Admin-only representation. Callers must still pass the authorization gate;
// this merely prevents passwords and unrelated fields from crossing that gate.
const toSafeAdminUserResponse = (user) => {
  const plainUser = toPlainObject(user);
  return {
    _id: plainUser._id,
    name: plainUser.name,
    email: plainUser.email,
    phone: plainUser.phone,
    role: plainUser.role,
    createdAt: plainUser.createdAt,
    bodyProfile: safeBodyProfile(plainUser.bodyProfile)
  };
};

module.exports = {
  BODY_PROFILE_FIELDS,
  MEASUREMENT_FIELDS,
  ProfileValidationError,
  safeBodyProfile,
  toSafeAdminUserResponse,
  toSafeUserResponse,
  validateBodyProfile,
  validateMeasurements,
  validateProfileUpdateInput
};
