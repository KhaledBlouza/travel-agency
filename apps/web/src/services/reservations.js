// apps/web/src/services/reservations.js
import api from './api';

export const createHold = async (holdData) => {
  const response = await api.post('/reservations/hold', holdData);
  return response.data;
};

export const createReservation = async (reservationData) => {
  const response = await api.post('/reservations', reservationData);
  return response.data;
};

export const getReservations = async (params) => {
  const response = await api.get('/reservations', { params });
  return response.data;
};

export const getReservationDetails = async (id) => {
  const response = await api.get(`/reservations/${id}`);
  return response.data;
};

export const cancelReservation = async (id, reason) => {
  const response = await api.patch(`/reservations/${id}/cancel`, { reason });
  return response.data;
};

export const processPayment = async (paymentData) => {
  const idempotencyKey = crypto.randomUUID();
  const response = await api.post('/payments', paymentData, {
    headers: {
      'Idempotency-Key': idempotencyKey
    }
  });
  return response.data;
};

export const getPaymentStatus = async (id) => {
  const response = await api.get(`/payments/${id}`);
  return response.data;
};