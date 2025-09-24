// apps/web/src/services/supplier.js
import api from './api';

export const getListings = async (params) => {
  const response = await api.get('/supplier/listings', { params });
  return response.data;
};

export const createListing = async (listingData) => {
  const response = await api.post('/supplier/listings', listingData);
  return response.data;
};

export const updateListing = async (id, listingData) => {
  const response = await api.patch(`/supplier/listings/${id}`, listingData);
  return response.data;
};

export const deleteListing = async (id) => {
  const response = await api.delete(`/supplier/listings/${id}`);
  return response.data;
};

export const getReservations = async (params) => {
  const response = await api.get('/supplier/reservations', { params });
  return response.data;
};

export const getInventory = async (type, params) => {
  const response = await api.get(`/inventory/${type}`, { params });
  return response.data;
};

export const updateInventory = async (type, updates) => {
  const response = await api.patch(`/inventory/${type}`, { updates });
  return response.data;
};