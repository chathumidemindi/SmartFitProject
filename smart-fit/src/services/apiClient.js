const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

const buildUrl = (endpoint) => `${API_BASE}${endpoint}`;

export const fetchJson = async (endpoint, options = {}) => {
  const response = await fetch(buildUrl(endpoint), {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Request failed');
  }

  return response.json();
};
