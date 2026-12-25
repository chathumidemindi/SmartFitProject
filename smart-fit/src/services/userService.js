import { fetchJson } from './apiClient';

export const fetchAvatars = async (params = {}) => {
  const searchParams = new URLSearchParams(params).toString();
  const query = searchParams ? `?${searchParams}` : '';
  const data = await fetchJson(`/avatars${query}`);
  return data.avatars;
};

export const login = (payload) =>
  fetchJson('/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
