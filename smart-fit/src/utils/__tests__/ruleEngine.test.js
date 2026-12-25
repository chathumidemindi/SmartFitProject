import {
  calculateCompatibility,
  explainCompatibility,
  DEFAULT_RULE_WEIGHTS,
  getRecommendationBreakdown,
  getRecommendationPercentage,
  setRuleWeights,
} from '../ruleEngine';

const baseTraits = {
  skinTone: 'medium',
  bodyType: 'average',
  selectedSize: 'M',
};

const baseItem = {
  bodyTypes: ['average'],
  skinTones: ['medium'],
  colorFamily: 'navy',
  category: 'outerwear',
};

afterEach(() => {
  setRuleWeights(DEFAULT_RULE_WEIGHTS);
});

describe('ruleEngine', () => {
  it('calculates full compatibility when traits align', () => {
    const score = calculateCompatibility(baseTraits, baseItem);
    const weights = {
      ...DEFAULT_RULE_WEIGHTS,
    };
    expect(score).toBe(
      weights.bodyTypeMatch + weights.skinToneMatch + weights.categoryAffinity
    );
  });

  it('caps total score at 100 even if weights exceed', () => {
    setRuleWeights({ bodyTypeMatch: 60, skinToneMatch: 50, categoryAffinity: 40 });
    const score = calculateCompatibility(baseTraits, {
      ...baseItem,
      category: 'tops',
    });
    expect(score).toBeLessThanOrEqual(100);
  });

  it('explains compatibility with breakdown', () => {
    const insight = explainCompatibility(baseTraits, baseItem);
    expect(insight.score).toBeGreaterThan(0);
    expect(insight.reasons.length).toBe(3);
    expect(insight.scoreBreakdown.bodyType).toBe(DEFAULT_RULE_WEIGHTS.bodyTypeMatch);
  });

  it('reduces skin-tone score when color harmony is weak', () => {
    const insight = explainCompatibility(baseTraits, {
      ...baseItem,
      colorFamily: 'royal-blue',
    });
    expect(insight.scoreBreakdown.skinTone).toBeLessThan(DEFAULT_RULE_WEIGHTS.skinToneMatch);
    expect(insight.scoreBreakdown.skinTone).toBeGreaterThan(0);
  });

  it('prefers slim profile for small size over average and curvy', () => {
    const item = {
      ...baseItem,
      bodyTypes: ['slim', 'average', 'curvy'],
      category: 'tops',
    };

    const slimScore = calculateCompatibility({ ...baseTraits, selectedSize: 'S', bodyType: 'slim' }, item);
    const averageScore = calculateCompatibility({ ...baseTraits, selectedSize: 'S', bodyType: 'average' }, item);
    const curvyScore = calculateCompatibility({ ...baseTraits, selectedSize: 'S', bodyType: 'curvy' }, item);

    expect(slimScore).toBeGreaterThan(averageScore);
    expect(averageScore).toBeGreaterThan(curvyScore);
  });

  it('returns zero score when item missing', () => {
    expect(calculateCompatibility(baseTraits, null)).toBe(0);
    expect(explainCompatibility(baseTraits, null)).toEqual({
      score: 0,
      reasons: [],
      scoreBreakdown: {
        bodyType: 0,
        skinTone: 0,
        category: 0,
      },
    });
  });

  describe('getRecommendationPercentage', () => {
    it('rewards exact size/body-shape matches and valid dynamic color harmony', () => {
      const score = getRecommendationPercentage(
        { size: 'Small', bodyShape: 'Small', skinTone: 'Fair' },
        {
          size: 'Small',
          bodyShapeCompatibility: ['Sleek', 'Balanced'],
          color: 'Black',
        }
      );

      expect(score).toBeGreaterThanOrEqual(50);
      expect(score).toBeLessThanOrEqual(95);
    });

    it('returns bounded score between 50 and 95', () => {
      const score = getRecommendationPercentage(
        { size: 'Small', bodyShape: 'Large', skinTone: 'Fair' },
        {
          size: 'XL',
          bodyShapeCompatibility: ['Sleek', 'Balanced'],
          color: 'White',
        }
      );

      expect(score).toBeGreaterThanOrEqual(50);
      expect(score).toBeLessThanOrEqual(95);
    });

    it('supports RGB garment color input for dynamic harmony scoring', () => {
      const score = getRecommendationPercentage(
        { size: 'Medium', bodyShape: 'Medium', skinTone: 'Dark' },
        {
          size: 'Medium',
          bodyShapeCompatibility: ['Balanced'],
          color: 'rgb(255, 255, 255)',
        }
      );

      expect(score).toBeGreaterThanOrEqual(50);
      expect(score).toBeLessThanOrEqual(95);
    });
  });

  describe('getRecommendationBreakdown', () => {
    it('returns weighted sub-scores and a total matching getRecommendationPercentage', () => {
      const user = { size: 'Medium', bodyShape: 'Medium', skinTone: 'Fair' };
      const clothingItem = {
        size: 'Medium',
        bodyShapeCompatibility: ['Balanced', 'Sleek'],
        color: 'Black',
      };

      const breakdown = getRecommendationBreakdown(user, clothingItem);
      const total = getRecommendationPercentage(user, clothingItem);

      expect(breakdown.totalPercentage).toBe(total);
      expect(total).toBeGreaterThanOrEqual(50);
      expect(total).toBeLessThanOrEqual(95);
    });

    it('returns zeroed breakdown for missing user or item', () => {
      expect(getRecommendationBreakdown(null, null)).toEqual({
        totalPercentage: 0,
        size: { score: 0, max: 60, percentage: 0 },
        bodyShape: { score: 0, max: 30, percentage: 0 },
        colorTone: { score: 0, max: 30, percentage: 0 },
      });
    });
  });
});
