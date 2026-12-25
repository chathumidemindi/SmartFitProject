const User = require('../models/User');
const Clothes = require('../models/Clothes');
const { generateRecommendations } = require('../services/recommendationService');
const path = require('path');
const { readFile } = require('fs/promises');

// Fallback helper if DB is empty
const loadFallbackClothes = async () => {
  try {
    const clothesPath = path.join(__dirname, '..', 'data', 'clothes.json');
    const data = await readFile(clothesPath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

/**
 * POST /api/recommendations OR POST /api/recommendations/:userId
 * Generates gender-filtered clothing recommendations with scores and explanations
 */
const noAuthenticationContext = async () => null;

exports.createGetRecommendationsHandler = ({
  getAuthenticatedUser = noAuthenticationContext,
  userModel = User
} = {}) => async (req, res, next) => {
  try {
    const userId = req.params.userId || req.body.userId;
    const {
      genderPreference: rawGenderPref,
      category: rawCategory,
      styleTag,
      bodyProfile: inlineBodyProfile,
      bodyType: inlineBodyType,
      skinTone: inlineSkinTone,
      user: nestedUser,
      clothing: nestedClothing
    } = req.body;

    // Handle nested format { user: {...}, clothing: {...} } from TryOn page
    const userGender = nestedUser?.gender || rawGenderPref;
    const userBodyType = nestedUser?.bodyType || inlineBodyType;
    const userSkinTone = nestedUser?.skinTone || inlineSkinTone;
    const category = nestedClothing?.category || rawCategory;

    const isGuestRequest = !userId || userId === 'guest' || userId === 'demo';
    let userProfile = inlineBodyProfile ? { ...inlineBodyProfile } : null;

    // A non-guest identifier is only a requested resource. The trusted
    // authentication dependency must authorize it before any database read.
    if (!isGuestRequest) {
      const authenticatedUser = await getAuthenticatedUser(req);
      if (!authenticatedUser || !authenticatedUser.userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication integration is required to use a stored profile.',
          data: null
        });
        return;
      }
      if (String(authenticatedUser.userId) !== String(userId)) {
        res.status(403).json({ success: false, message: 'You may only use your own profile.', data: null });
        return;
      }

      const user = await userModel.findById(authenticatedUser.userId);
      if (!user || !user.bodyProfile) {
        res.status(404).json({ success: false, message: 'Stored user profile not found.', data: null });
        return;
      }
      userProfile = { ...user.bodyProfile.toObject() };
    } else if (!userProfile) {
      res.status(400).json({
        success: false,
        message: 'Guest recommendations require explicitly supplied inline profile data.',
        data: null
      });
      return;
    }

    if (userGender) {
      const lowerG = String(userGender).toLowerCase().trim();
      userProfile.genderPreference = (lowerG === 'men' || lowerG === 'male') ? 'male' : (lowerG === 'women' || lowerG === 'female') ? 'female' : 'unisex';
    }

    if (userBodyType) {
      userProfile.bodyType = userBodyType;
    }

    if (userSkinTone) {
      userProfile.skinTone = userSkinTone;
    }

    if (!userProfile.bodyType) {
      userProfile.bodyType = userProfile.genderPreference === 'male' ? 'trapezoid' : 'hourglass';
    }

    // Fetch clothing items strictly from MongoDB Atlas
    let garments = await Clothes.find({ status: 'active' }).lean();
    if (!garments) {
      garments = [];
    }

    // Generate gender-filtered and scored recommendations
    const recommendations = generateRecommendations({
      userProfile,
      garments,
      filters: {
        category,
        styleTag,
        genderPreference: userProfile.genderPreference,
        targetProductId: nestedClothing?.productId
      }
    });

    res.json({
      success: true,
      message: 'Recommendations generated successfully',
      data: {
        count: recommendations.length,
        recommendations
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getRecommendations = exports.createGetRecommendationsHandler();
