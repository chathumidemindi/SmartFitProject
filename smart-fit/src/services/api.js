const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';
const SERVER_BASE = API_BASE.replace(/\/api\/?$/, '');

const buildUrl = (endpoint) => `${API_BASE}${endpoint}`;

export const resolveImageUrl = (imagePath) => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:image')) {
    return imagePath;
  }
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${SERVER_BASE}${cleanPath}`;
};

export const fetchJson = async (endpoint, options = {}) => {
  const url = buildUrl(endpoint);
  console.log(`[API Request] ${options.method || 'GET'} -> ${url}`);
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
      ...options,
    });

    if (!response.ok) {
      const errorText = await response.text();
      let message = `Request to ${endpoint} failed with status ${response.status}`;
      try {
        const parsed = JSON.parse(errorText);
        message = parsed.message || message;
      } catch {
        message = errorText || message;
      }
      console.error(`[API Error] ${endpoint}:`, message);
      throw new Error(message);
    }

    const data = await response.json();
    console.log(`[API Success] ${endpoint}:`, data);
    return data;
  } catch (error) {
    console.error(`[API Exception] ${endpoint}:`, error.message);
    throw error;
  }
};

/**
 * Fetch all clothing items from backend
 * GET /api/clothes
 */
export const fetchProducts = async (params = {}) => {
  const searchParams = new URLSearchParams(params).toString();
  const endpoint = searchParams ? `/clothes?${searchParams}` : '/clothes';
  const response = await fetchJson(endpoint);
  return response.data || [];
};

/**
 * Send physical measurements or manual selection to backend body analyzer
 * POST /api/body/analyze
 */
export const analyzeBodyType = (measurements, gender = 'female', manualBodyType = null) => {
  console.log('[analyzeBodyType] Input:', { measurements, gender, manualBodyType });
  return fetchJson('/body/analyze', {
    method: 'POST',
    body: JSON.stringify({
      measurements,
      gender: (typeof gender === 'string' && (gender === 'male' || gender === 'female')) ? gender : (gender ? String(gender) : 'female'),
      manualBodyType: manualBodyType ? manualBodyType.toLowerCase() : null
    }),
  });
};

/**
 * Save user fashion & body profile in MongoDB Atlas
 * POST /api/users/profile
 */
export const saveBodyProfile = (profileData) => {
  console.log('[saveBodyProfile] Saving profile data:', profileData);
  return fetchJson('/users/profile', {
    method: 'POST',
    body: JSON.stringify(profileData),
  });
};

/**
 * Get saved user profile by authenticated user ID.
 * The backend still requires its route parameter for compatibility, but it
 * verifies that it matches the trusted authenticated identity.
 * GET /api/users/profile/:id
 */
export const getUserProfile = (userId) => {
  console.log('[getUserProfile] Fetching profile for authenticated user ID');
  return fetchJson(`/users/profile/${encodeURIComponent(userId)}`);
};

/**
 * Fetch personalized recommendations from backend recommendation engine.
 * A stored profile requires a trusted authenticated user ID; guest requests
 * use the inline body-profile payload.
 * POST /api/recommendations/:userId
 */
export const getRecommendations = (userId = 'guest', payload = {}) => {
  console.log('[getRecommendations] Fetching recommendations for:', userId, 'Payload:', payload);
  return fetchJson(`/recommendations/${encodeURIComponent(userId)}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

export const getBackendRecommendations = getRecommendations;
