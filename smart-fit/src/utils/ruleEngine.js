export const DEFAULT_RULE_WEIGHTS = {
  bodyTypeMatch: 40,
  skinToneMatch: 30,
  categoryAffinity: 30,
};

export const RECOMMENDATION_WEIGHTS = {
  size: 60,
  bodyShape: 30,
  colorTone: 30,
};

let activeRuleWeights = { ...DEFAULT_RULE_WEIGHTS };
let tryOnCategoryOverrides = { women: true, men: true };

const USER_SIZE_MAP = {
  small: 'small',
  s: 'small',
  medium: 'medium',
  m: 'medium',
  xl: 'xl',
  'extra large': 'xl',
  'extra-large': 'xl',
  large: 'xl',
  l: 'xl',
};

const USER_BODY_SHAPE_MAP = {
  sleek: 'small',
  slim: 'small',
  small: 'small',
  balanced: 'medium',
  average: 'medium',
  medium: 'medium',
  large: 'large',
  curvy: 'large',
};

const SKIN_TONE_HEX_BASE = {
  light: '#fbe8d3',
  medium: '#d1a27f',
  dark: '#8d5524',
};

export const setRuleWeights = (weights) => {
  activeRuleWeights = { ...DEFAULT_RULE_WEIGHTS, ...weights };
};

export const getRuleWeights = () => ({ ...activeRuleWeights });

export const setTryOnCategoryOverrides = (overrides) => {
  tryOnCategoryOverrides = { ...tryOnCategoryOverrides, ...overrides };
};

export const getTryOnCategoryOverrides = () => ({ ...tryOnCategoryOverrides });

const categoryAffinityMatrix = {
  outerwear: { suitableFor: ['average', 'slim', 'curvy'] },
  tops: { suitableFor: ['slim', 'average', 'curvy'] },
  bottoms: { suitableFor: ['average', 'curvy'], neutral: ['slim'] },
  dresses: { suitableFor: ['average', 'curvy'], neutral: ['slim'] },
};

const colorHarmonyMatrix = {
  light: {
    strong: ['navy', 'emerald', 'charcoal', 'burgundy', 'royal-blue', 'light-blue'],
    balanced: ['white', 'taupe', 'beige', 'khaki', 'burnt-orange'],
  },
  medium: {
    strong: ['emerald', 'burnt-orange', 'olive', 'navy', 'khaki'],
    balanced: ['white', 'charcoal', 'light-blue', 'burgundy'],
  },
  dark: {
    strong: ['white', 'emerald', 'royal-blue', 'burnt-orange', 'khaki'],
    balanced: ['charcoal', 'navy', 'light-blue', 'burgundy'],
  },
};

const sizeBodyAlignmentMatrix = {
  S: { slim: 1, average: 0.65, curvy: 0.3 },
  M: { slim: 0.75, average: 1, curvy: 0.7 },
  L: { slim: 0.45, average: 0.8, curvy: 1 },
  XL: { slim: 0.3, average: 0.7, curvy: 1 },
};

const normalizeSize = (size) => {
  if (!size) return '';
  return String(size).trim().toUpperCase();
};

const normalizeColorFamily = (colorFamily) => {
  if (!colorFamily) return '';
  return String(colorFamily).trim().toLowerCase();
};

const normalizeInput = (value) => String(value ?? '').trim().toLowerCase();

const normalizeUserSize = (value) => USER_SIZE_MAP[normalizeInput(value)] ?? '';

const normalizeBodyShape = (value) => USER_BODY_SHAPE_MAP[normalizeInput(value)] ?? '';

const normalizeSkinToneTier = (value) => {
  const normalized = normalizeInput(value);
  if (!normalized) return '';
  if (normalized === 'light') return 'fair';
  if (normalized === 'fair' || normalized === 'medium' || normalized === 'dark') return normalized;
  return '';
};

const hexToRgb = (hex) => {
  const value = normalizeInput(hex).replace('#', '');
  if (!/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(value)) return null;
  const expanded = value.length === 3 ? value.split('').map((char) => `${char}${char}`).join('') : value;
  return {
    r: Number.parseInt(expanded.slice(0, 2), 16),
    g: Number.parseInt(expanded.slice(2, 4), 16),
    b: Number.parseInt(expanded.slice(4, 6), 16),
  };
};

const rgbStringToRgb = (rgbString) => {
  const normalized = normalizeInput(rgbString);
  const match = normalized.match(/^rgb\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\)$/);
  if (!match) return null;
  const [, red, green, blue] = match;
  const r = Number(red);
  const g = Number(green);
  const b = Number(blue);
  if ([r, g, b].some((channel) => Number.isNaN(channel) || channel < 0 || channel > 255)) {
    return null;
  }
  return { r, g, b };
};

const resolveNamedColorToRgb = (colorName) => {
  if (typeof document === 'undefined') return null;
  const sample = document.createElement('span');
  sample.style.color = colorName;
  document.body.appendChild(sample);
  const computed = window.getComputedStyle(sample).color;
  document.body.removeChild(sample);
  return rgbStringToRgb(computed);
};

const parseColorToRgb = (colorValue) => {
  if (!colorValue) return null;

  if (typeof colorValue === 'object') {
    const r = Number(colorValue.r);
    const g = Number(colorValue.g);
    const b = Number(colorValue.b);
    if ([r, g, b].some((channel) => Number.isNaN(channel) || channel < 0 || channel > 255)) {
      return null;
    }
    return { r, g, b };
  }

  if (typeof colorValue === 'string') {
    const normalized = normalizeInput(colorValue);
    if (normalized.startsWith('#')) return hexToRgb(normalized);
    if (normalized.startsWith('rgb(')) return rgbStringToRgb(normalized);
    return resolveNamedColorToRgb(normalized);
  }

  return null;
};

const rgbToHsl = ({ r, g, b }) => {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;

  let hue = 0;
  if (delta !== 0) {
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }

  const lightness = (max + min) / 2;
  const saturation =
    delta === 0 ? 0 : delta / (1 - Math.abs((2 * lightness) - 1));

  return { hue, saturation, lightness };
};

const resolveSkinToneBaseColor = (skinToneValue) => {
  if (!skinToneValue) return null;

  if (typeof skinToneValue === 'string') {
    const normalized = normalizeInput(skinToneValue);
    if (normalized.startsWith('#') || normalized.startsWith('rgb(')) {
      return parseColorToRgb(normalized);
    }
    const mappedHex = SKIN_TONE_HEX_BASE[normalized];
    if (mappedHex) return hexToRgb(mappedHex);
  }

  if (typeof skinToneValue === 'object') {
    return parseColorToRgb(skinToneValue);
  }

  return null;
};

const toPercent = (value) => Math.max(0, Math.min(100, value * 100));

const hueDistance = (hueA, hueB) => {
  const rawDiff = Math.abs(hueA - hueB);
  return Math.min(rawDiff, 360 - rawDiff);
};

const calculateDynamicToneHarmonyPercent = (skinToneColor, garmentColor) => {
  const skinToneHsl = rgbToHsl(skinToneColor);
  const garmentHsl = rgbToHsl(garmentColor);

  const hueSimilarity = 1 - (hueDistance(skinToneHsl.hue, garmentHsl.hue) / 180);
  const saturationSimilarity = 1 - Math.abs(skinToneHsl.saturation - garmentHsl.saturation);

  const lightnessContrast = Math.abs(skinToneHsl.lightness - garmentHsl.lightness);
  const targetContrast = 0.3;
  const contrastScore = 1 - Math.min(1, Math.abs(lightnessContrast - targetContrast) / targetContrast);

  const blendedHarmony =
    (hueSimilarity * 0.45) +
    (saturationSimilarity * 0.2) +
    (contrastScore * 0.35);

  return toPercent(blendedHarmony);
};

const scoreSizeMatch = (userSize, itemSize) => {
  const normalizedUserSize = normalizeInput(userSize);
  const normalizedItemSize = normalizeInput(itemSize);
  if (!normalizedUserSize || !normalizedItemSize) return RECOMMENDATION_WEIGHTS.size;
  return normalizedUserSize === normalizedItemSize
    ? RECOMMENDATION_WEIGHTS.size
    : Math.round(RECOMMENDATION_WEIGHTS.size * 0.95);
};

const scoreBodyShapeCompatibility = (userBodyShape, clothingItem = {}) => {
  const normalizedUserShape = normalizeBodyShape(userBodyShape);
  if (!normalizedUserShape) return Math.round(RECOMMENDATION_WEIGHTS.bodyShape * 0.4);

  const baseByShape = {
    small: 20,
    medium: 15,
    large: 10,
  };

  const rawCategory = normalizeInput(clothingItem.garmentType || clothingItem.category || clothingItem.name);
  const isCropTop = rawCategory.includes('crop-top') || rawCategory.includes('crop top') || rawCategory.includes('crop');
  const flatteringBonus = isCropTop && (normalizedUserShape === 'small' || normalizedUserShape === 'medium') ? 10 : 0;

  const score = (baseByShape[normalizedUserShape] ?? 12) + flatteringBonus;
  return Math.min(RECOMMENDATION_WEIGHTS.bodyShape, score);
};

const scoreSkinToneColorHarmony = (skinTone, colorValue) => {
  const skinToneTier = normalizeSkinToneTier(skinTone);
  if (!skinToneTier) return 5;

  const resolvedColor = normalizeInput(colorValue);
  const garmentRgb = parseColorToRgb(colorValue);

  let colorBucket = 'other';
  if (resolvedColor.includes('black') || resolvedColor === '#000000' || resolvedColor === '#000') {
    colorBucket = 'black';
  } else if (resolvedColor.includes('white') || resolvedColor === '#ffffff' || resolvedColor === '#fff') {
    colorBucket = 'white';
  } else if (garmentRgb) {
    const brightness = ((garmentRgb.r * 299) + (garmentRgb.g * 587) + (garmentRgb.b * 114)) / 1000;
    if (brightness <= 45) colorBucket = 'black';
    else if (brightness >= 220) colorBucket = 'white';
  }

  let colorBonus = 5;
  if (skinToneTier === 'fair') {
    if (colorBucket === 'black') colorBonus = 30;
    else if (colorBucket === 'white') colorBonus = 20;
  } else if (skinToneTier === 'medium') {
    if (colorBucket === 'black' || colorBucket === 'white') colorBonus = 20;
  } else if (skinToneTier === 'dark') {
    if (colorBucket === 'white') colorBonus = 30;
    else if (colorBucket === 'black') colorBonus = 20;
  }

  return Math.min(RECOMMENDATION_WEIGHTS.colorTone, colorBonus);
};

const normalizeRecommendationTotal = (score) => Math.round(Math.min(95, Math.max(50, score)));

// Modular recommendation breakdown for future avatar/visual layers.
// Exposes each weighted factor so UI can render transparent scoring details.
export const getRecommendationBreakdown = (user, clothingItem) => {
  if (!user || !clothingItem) {
    return {
      totalPercentage: 0,
      size: { score: 0, max: RECOMMENDATION_WEIGHTS.size, percentage: 0 },
      bodyShape: { score: 0, max: RECOMMENDATION_WEIGHTS.bodyShape, percentage: 0 },
      colorTone: { score: 0, max: RECOMMENDATION_WEIGHTS.colorTone, percentage: 0 },
    };
  }

  const sizeScore = scoreSizeMatch(user.size, clothingItem.size);
  const bodyShapeScore = scoreBodyShapeCompatibility(user.bodyShape, clothingItem);
  const colorToneScore = scoreSkinToneColorHarmony(user.skinTone, clothingItem.color);

  const totalPercentage = normalizeRecommendationTotal(sizeScore + bodyShapeScore + colorToneScore);

  return {
    totalPercentage,
    size: {
      score: sizeScore,
      max: RECOMMENDATION_WEIGHTS.size,
      percentage: normalizeScore((sizeScore / RECOMMENDATION_WEIGHTS.size) * 100),
    },
    bodyShape: {
      score: bodyShapeScore,
      max: RECOMMENDATION_WEIGHTS.bodyShape,
      percentage: normalizeScore((bodyShapeScore / RECOMMENDATION_WEIGHTS.bodyShape) * 100),
    },
    colorTone: {
      score: colorToneScore,
      max: RECOMMENDATION_WEIGHTS.colorTone,
      percentage: normalizeScore((colorToneScore / RECOMMENDATION_WEIGHTS.colorTone) * 100),
    },
  };
};

/**
 * calculateRecommendation - Direct weighted formula for try-on matching.
 * 
 * FinalScore =
 *   (ColorCompatibility × 0.5) +
 *   (BodyShapeCompatibility × 0.3) +
 *   (ContrastImpact × 0.2)
 * 
 * Result is clamped to [50, 95] and rounded.
 */
export const calculateRecommendation = (skinTone, bodyShape, garmentColor) => {
  // Normalize inputs.
  const normalizedSkinTone = normalizeSkinToneName(skinTone);
  const normalizedBodyShape = normalizeBodyShapeName(bodyShape);
  const normalizedGarmentColor = normalizeGarmentColorName(garmentColor);

  // COLOR COMPATIBILITY
  let colorCompatibility = 0;
  if (normalizedSkinTone === 'fair') {
    if (normalizedGarmentColor === 'black') colorCompatibility = 85;
    else if (normalizedGarmentColor === 'white') colorCompatibility = 70;
  } else if (normalizedSkinTone === 'medium') {
    if (normalizedGarmentColor === 'black' || normalizedGarmentColor === 'white') {
      colorCompatibility = 80;
    }
  } else if (normalizedSkinTone === 'dark') {
    if (normalizedGarmentColor === 'white') colorCompatibility = 90;
    else if (normalizedGarmentColor === 'black') colorCompatibility = 75;
  }

  // BODY SHAPE COMPATIBILITY (Crop Tops assumed)
  let bodyShapeCompatibility = 0;
  if (normalizedBodyShape === 'small') bodyShapeCompatibility = 85;
  else if (normalizedBodyShape === 'medium') bodyShapeCompatibility = 75;
  else if (normalizedBodyShape === 'large') bodyShapeCompatibility = 70;

  // CONTRAST IMPACT
  const skinBrightness = getSkinBrightness(normalizedSkinTone);
  const garmentBrightness = getGarmentBrightness(normalizedGarmentColor);
  const contrast = Math.abs(skinBrightness - garmentBrightness);

  let contrastImpact = 0;
  if (contrast === 2) contrastImpact = 15;
  else if (contrast === 1) contrastImpact = 8;
  else if (contrast === 0) contrastImpact = 5;

  // WEIGHTED FORMULA
  const finalScore =
    (colorCompatibility * 0.5) +
    (bodyShapeCompatibility * 0.3) +
    (contrastImpact * 0.2);

  // CLAMP AND ROUND
  return Math.round(Math.min(95, Math.max(50, finalScore)));
};

const normalizeSkinToneName = (value) => {
  const norm = normalizeInput(value);
  if (norm === 'light') return 'fair';
  if (norm === 'fair' || norm === 'medium' || norm === 'dark') return norm;
  return 'medium';
};

const normalizeBodyShapeName = (value) => {
  const norm = normalizeInput(value);
  const bodyShapeMap = {
    sleek: 'small',
    slim: 'small',
    small: 'small',
    balanced: 'medium',
    average: 'medium',
    medium: 'medium',
    large: 'large',
    curvy: 'large',
  };
  return bodyShapeMap[norm] ?? 'medium';
};

const normalizeGarmentColorName = (value) => {
  const norm = normalizeInput(value);
  if (norm.includes('black') || norm === '#000000' || norm === '#000') return 'black';
  if (norm.includes('white') || norm === '#ffffff' || norm === '#fff') return 'white';
  return 'neutral';
};

const getSkinBrightness = (skinTone) => {
  // Fair → 3, Medium → 2, Dark → 1
  if (skinTone === 'fair') return 3;
  if (skinTone === 'dark') return 1;
  return 2;
};

const getGarmentBrightness = (garmentColor) => {
  // White → 3, Black → 1
  if (garmentColor === 'white') return 3;
  if (garmentColor === 'black') return 1;
  return 2;
};

// Returns only the final recommendation percentage (0-100) for compact consumption.
export const getRecommendationPercentage = (user, clothingItem) =>
  calculateRecommendation(
    user?.skinTone ?? 'Medium',
    user?.bodyShape ?? 'Medium',
    clothingItem?.color ?? '#808080'
  );

const resolveSkinToneWeight = (skinTone, colorFamily, itemSkinTones, weights) => {
  const toneRules = colorHarmonyMatrix[skinTone];
  const normalizedColor = normalizeColorFamily(colorFamily);

  if (toneRules && normalizedColor) {
    if (toneRules.strong.includes(normalizedColor)) {
      return {
        score: weights.skinToneMatch,
        reason: 'Color family strongly complements the selected skin tone.',
      };
    }
    if (toneRules.balanced.includes(normalizedColor)) {
      return {
        score: Math.round(weights.skinToneMatch * 0.7),
        reason: 'Color family offers balanced harmony with the selected skin tone.',
      };
    }
    return {
      score: Math.round(weights.skinToneMatch * 0.25),
      reason: 'Color family has limited harmony with the selected skin tone.',
    };
  }

  if (itemSkinTones?.includes(skinTone)) {
    return {
      score: weights.skinToneMatch,
      reason: 'Color palette complements the selected skin tone.',
    };
  }

  return {
    score: 0,
    reason: 'Consider a color better suited to the skin tone.',
  };
};

const resolveBodyTypeWeight = (bodyType, selectedSize, itemBodyTypes, weights) => {
  if (!itemBodyTypes?.includes(bodyType)) {
    return {
      score: 0,
      reason: 'Body type match could improve for ideal fit.',
    };
  }

  const normalizedSize = normalizeSize(selectedSize);
  if (!normalizedSize) {
    return {
      score: weights.bodyTypeMatch,
      reason: 'Body type aligns with garment cut.',
    };
  }

  const alignmentFactor = sizeBodyAlignmentMatrix[normalizedSize]?.[bodyType] ?? 1;
  const score = Math.round(weights.bodyTypeMatch * alignmentFactor);

  if (alignmentFactor >= 0.95) {
    return {
      score,
      reason: 'Body profile aligns strongly with the selected size.',
    };
  }
  if (alignmentFactor >= 0.65) {
    return {
      score,
      reason: 'Body profile is reasonably aligned with the selected size.',
    };
  }

  return {
    score,
    reason: 'Selected size and body profile are less aligned; consider a roomier size.',
  };
};

const normalizeScore = (score) => Math.round(Math.min(100, Math.max(0, score)));

const resolveCategoryWeight = (itemCategory, bodyType, weights) => {
  const config = categoryAffinityMatrix[itemCategory];
  if (!config) return 0;
  if (config.suitableFor?.includes(bodyType)) {
    return weights.categoryAffinity;
  }
  if (config.neutral?.includes(bodyType)) {
    return weights.categoryAffinity / 2;
  }
  return 0;
};

export const calculateCompatibility = (traits, item, weights = getRuleWeights()) => {
  if (!traits || !item) return 0;
  const categoryOverride = getTryOnCategoryOverrides()[item.gender ?? item.category] ?? true;
  if (!categoryOverride) return 0;
  const { bodyType, skinTone, selectedSize } = traits;
  let score = 0;

  score += resolveBodyTypeWeight(bodyType, selectedSize, item.bodyTypes, weights).score;

  score += resolveSkinToneWeight(skinTone, item.colorFamily, item.skinTones, weights).score;

  score += resolveCategoryWeight(item.category, bodyType, weights);

  return normalizeScore(score);
};

export const explainCompatibility = (traits, item, weights = getRuleWeights()) => {
  if (!traits || !item) {
    return {
      score: 0,
      reasons: [],
      scoreBreakdown: {
        bodyType: 0,
        skinTone: 0,
        category: 0,
      },
    };
  }
  const categoryOverride = getTryOnCategoryOverrides()[item.gender ?? item.category] ?? true;
  if (!categoryOverride) {
    return {
      score: 0,
      reasons: ['Virtual try-on is currently unavailable for this category.'],
      scoreBreakdown: {
        bodyType: 0,
        skinTone: 0,
        category: 0,
      },
    };
  }

  const reasons = [];
  const scoreBreakdown = {
    bodyType: 0,
    skinTone: 0,
    category: 0,
  };

  const bodyTypeResult = resolveBodyTypeWeight(
    traits.bodyType,
    traits.selectedSize,
    item.bodyTypes,
    weights
  );
  scoreBreakdown.bodyType = bodyTypeResult.score;
  reasons.push(bodyTypeResult.reason);

  const skinToneResult = resolveSkinToneWeight(
    traits.skinTone,
    item.colorFamily,
    item.skinTones,
    weights
  );
  scoreBreakdown.skinTone = skinToneResult.score;
  reasons.push(skinToneResult.reason);

  const categoryScore = resolveCategoryWeight(item.category, traits.bodyType, weights);
  if (categoryScore > 0) {
    reasons.push('Silhouette is suited to the chosen body type.');
    scoreBreakdown.category = categoryScore;
  } else {
    reasons.push('This silhouette is a flexible option but not optimized.');
  }

  return {
    score: normalizeScore(scoreBreakdown.bodyType + scoreBreakdown.skinTone + scoreBreakdown.category),
    reasons,
    scoreBreakdown,
  };
};
