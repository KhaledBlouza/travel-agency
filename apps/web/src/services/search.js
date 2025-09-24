// apps/web/src/services/search.js
import api from './api';

export const searchHotels = async (params) => {
  const response = await api.get('/search/hotels', { params });
  return response.data;
};

export const searchCars = async (params) => {
  const response = await api.get('/search/cars', { params });
  return response.data;
};

export const searchFlights = async (params) => {
  const response = await api.get('/search/flights', { params });
  return response.data;
};

export const searchPackages = async (params) => {
  const response = await api.get('/search/packages', { params });
  return response.data;
};

export const getHotelDetails = async (id) => {
  const response = await api.get(`/hotels/${id}`);
  return response.data;
};

export const getCarDetails = async (id) => {
  const response = await api.get(`/cars/${id}`);
  return response.data;
};

export const getFlightDetails = async (id) => {
  const response = await api.get(`/flights/${id}`);
  return response.data;
};

export const getPackageDetails = async (id) => {
  const response = await api.get(`/packages/${id}`);
  return response.data;
};
