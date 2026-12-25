const path = require('path');
const { readFile } = require('fs/promises');
const User = require('../models/User');
const { calculateBodyType } = require('../services/bodyTypeService');
const {
	ProfileValidationError,
	toSafeAdminUserResponse,
	toSafeUserResponse,
	validateProfileUpdateInput
} = require('../security/profileData');

const avatarsPath = path.join(__dirname, '..', 'data', 'avatars.json');
const noAuthenticationContext = async () => null;

// GET /api/users — list all registered users for admin (exclude passwords)
exports.createListAllUsersHandler = ({ getAuthenticatedUser = noAuthenticationContext } = {}) => async (req, res, next) => {
	try {
		const authenticatedUser = await getAuthenticatedUser(req);
		if (!authenticatedUser || authenticatedUser.role !== 'admin') {
			res.status(authenticatedUser ? 403 : 401).json({
				success: false,
				message: authenticatedUser ? 'Administrator access is required.' : 'Authentication integration is required for user listing.',
				data: null
			});
			return;
		}

		const users = await User.find().select('-password').sort({ createdAt: -1 });
		res.json({ success: true, users: users.map(toSafeAdminUserResponse) });
	} catch (error) {
		next(error);
	}
};
exports.listAllUsers = exports.createListAllUsersHandler();

const readAvatars = async () => {
	const file = await readFile(avatarsPath, 'utf-8');
	return JSON.parse(file);
};

// Existing avatar listing handlers
exports.listAvatars = async (req, res, next) => {
	try {
		const { skinTone, bodyType } = req.query;
		const avatars = await readAvatars();
		const filtered = avatars.filter((avatar) => {
			const matchesSkinTone = skinTone ? avatar.skinTone === skinTone : true;
			const matchesBodyType = bodyType ? avatar.bodyType === bodyType : true;
			return matchesSkinTone && matchesBodyType;
		});
		res.json({ success: true, message: 'Avatars fetched successfully', data: { avatars: filtered } });
	} catch (error) {
		next(error);
	}
};

exports.getAvatarById = async (req, res, next) => {
	try {
		const avatars = await readAvatars();
		const avatar = avatars.find((entry) => entry.id === req.params.id);
		if (!avatar) {
			res.status(404).json({ success: false, message: 'Avatar not found', data: null });
			return;
		}
		res.json({ success: true, message: 'Avatar fetched successfully', data: avatar });
	} catch (error) {
		next(error);
	}
};

/**
 * POST /api/users/profile
 * Save or update the authenticated user's profile with body measurements,
 * calculated body type, and skin tone.
 */
// The authentication owner will inject this dependency after agreeing on the
// shared contract. It must return { userId } from trusted authentication state,
// never from request headers, body, query parameters, or route parameters.
exports.createSaveProfileHandler = ({
	getAuthenticatedUser = noAuthenticationContext,
	userModel = User,
	bodyTypeCalculator = calculateBodyType
} = {}) => async (req, res, next) => {
	try {
		const authenticatedUser = await getAuthenticatedUser(req);
		if (!authenticatedUser || !authenticatedUser.userId) {
			res.status(401).json({
				success: false,
				message: 'Authentication integration is required to update a profile.',
				data: null
			});
			return;
		}

		const input = validateProfileUpdateInput(req.body);
		const profileInput = input.bodyProfile || {};
		const measurements = profileInput.measurements || {};
		const skinTone = profileInput.skinTone || 'medium';
		const genderPreference = profileInput.genderPreference || 'unisex';
		const manualBodyType = input.manualBodyType;

		let bodyType = profileInput.bodyType || manualBodyType;
		let confidence = profileInput.confidence === undefined ? 100 : profileInput.confidence;
		const upperMeasurement = measurements.chest || measurements.bust || measurements.shoulderWidth || measurements.shoulder;

		// Preserve the existing calculation and manual-override behavior.
		if ((!bodyType || manualBodyType) && upperMeasurement && measurements.waist && measurements.hip) {
			const calculated = bodyTypeCalculator({
				measurements,
				manualBodyType,
				gender: genderPreference,
				genderPreference
			});
			bodyType = calculated.bodyType;
			confidence = calculated.confidence;
		}

		if (!bodyType) {
			res.status(400).json({
				success: false,
				message: 'Please provide either body measurements or select a body type.',
				data: null
			});
			return;
		}

		const update = {
			bodyProfile: {
				genderPreference,
				measurements,
				bodyType,
				confidence,
				skinTone
			}
		};
		if (input.name !== undefined) update.name = input.name;

		const user = await userModel.findOneAndUpdate(
			{ _id: authenticatedUser.userId },
			{ $set: update },
			{ new: true, runValidators: true }
		);

		if (!user) {
			res.status(404).json({ success: false, message: 'Authenticated user account not found.', data: null });
			return;
		}

		res.json({
			success: true,
			message: 'User body profile saved successfully.',
			data: { user: toSafeUserResponse(user) }
		});
	} catch (error) {
		if (error instanceof ProfileValidationError) {
			res.status(400).json({ success: false, message: error.message, data: null });
			return;
		}
		next(error);
	}
};

exports.saveProfile = exports.createSaveProfileHandler();

/**
 * GET /api/users/profile/:id
 * Retrieve the authenticated user's profile. The route parameter is retained
 * for compatibility but cannot select another account.
 */
exports.createGetProfileHandler = ({
	getAuthenticatedUser = noAuthenticationContext,
	userModel = User
} = {}) => async (req, res, next) => {
	try {
		const authenticatedUser = await getAuthenticatedUser(req);
		if (!authenticatedUser || !authenticatedUser.userId) {
			res.status(401).json({
				success: false,
				message: 'Authentication integration is required to read a profile.',
				data: null
			});
			return;
		}

		const requestedId = req.params.id;
		if (requestedId && requestedId !== String(authenticatedUser.userId)) {
			res.status(403).json({ success: false, message: 'You may only access your own profile.', data: null });
			return;
		}

		const user = await userModel.findById(authenticatedUser.userId);

		if (!user) {
			res.status(404).json({ success: false, message: 'User profile not found', data: null });
			return;
		}

		res.json({
			success: true,
			message: 'User profile fetched successfully',
			data: { user: toSafeUserResponse(user) }
		});
	} catch (error) {
		next(error);
	}
};

exports.getProfileById = exports.createGetProfileHandler();
