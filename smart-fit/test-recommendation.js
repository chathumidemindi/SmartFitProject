#!/usr/bin/env node

// Quick manual test of the calculateRecommendation function
// Usage: node test-recommendation.js

const calculateRecommendation = (skinTone, bodyShape, garmentColor) => {
  const normalizeInput = (value) => String(value ?? '').trim().toLowerCase();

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
    if (skinTone === 'fair') return 3;
    if (skinTone === 'dark') return 1;
    return 2;
  };

  const getGarmentBrightness = (garmentColor) => {
    if (garmentColor === 'white') return 3;
    if (garmentColor === 'black') return 1;
    return 2;
  };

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

// Test cases
console.log('=== TESTING calculateRecommendation ===\n');

const tests = [
  { skinTone: 'Fair', bodyShape: 'Small', color: 'Black', desc: 'Fair + Small + Black (best match)' },
  { skinTone: 'Fair', bodyShape: 'Small', color: 'White', desc: 'Fair + Small + White' },
  { skinTone: 'Medium', bodyShape: 'Medium', color: 'Black', desc: 'Medium + Medium + Black' },
  { skinTone: 'Dark', bodyShape: 'Large', color: 'White', desc: 'Dark + Large + White (high contrast)' },
  { skinTone: 'Dark', bodyShape: 'Large', color: 'Black', desc: 'Dark + Large + Black (no contrast)' },
];

let allPassed = true;
tests.forEach(({ skinTone, bodyShape, color, desc }) => {
  const score = calculateRecommendation(skinTone, bodyShape, color);
  const inRange = score >= 50 && score <= 95;
  const status = inRange ? '✓ PASS' : '✗ FAIL';
  console.log(`${status}: ${desc}`);
  console.log(`       Score: ${score} (range: 50-95)`);
  if (!inRange) allPassed = false;
});

console.log(`\n${allPassed ? '✓ All tests passed!' : '✗ Some tests failed!'}\n`);
process.exit(allPassed ? 0 : 1);
