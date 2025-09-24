// apps/web/src/services/favorites.js
import api from './api';

export const getFavorites = async (params) => {
  const response = await api.get('/favorites', { params });
  return response.data;
};

export const addFavorite = async (favoriteData) => {
  const response = await api.post('/favorites', favoriteData);
  return response.data;
};

export const removeFavorite = async (favoriteId) => {
  const response = await api.delete(`/favorites/${favoriteId}`);
  return response.data;
};