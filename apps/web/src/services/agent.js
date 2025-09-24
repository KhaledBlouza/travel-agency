// apps/web/src/services/agent.js
import api from './api';

// Dashboard
export const getDashboardData = async () => {
  const response = await api.get('/agent/dashboard');
  return response.data;
};

// Reservations
export const getReservations = async (params) => {
  const response = await api.get('/agent/reservations', { params });
  return response.data;
};

export const getReservationDetails = async (id) => {
  const response = await api.get(`/agent/reservations/${id}`);
  return response.data;
};

export const updateReservation = async (id, updates) => {
  const response = await api.patch(`/agent/reservations/${id}`, updates);
  return response.data;
};

export const contactClient = async (reservationId, method, message) => {
  const response = await api.post(`/agent/reservations/${reservationId}/contact`, {
    method,
    message
  });
  return response.data;
};

// Complaints
export const getComplaints = async (params) => {
  const response = await api.get('/agent/complaints', { params });
  return response.data;
};

export const getComplaintDetails = async (id) => {
  const response = await api.get(`/agent/complaints/${id}`);
  return response.data;
};

export const updateComplaint = async (id, updates) => {
  const response = await api.patch(`/agent/complaints/${id}`, updates);
  return response.data;
};

export const replyToComplaint = async (id, message) => {
  const response = await api.post(`/agent/complaints/${id}/reply`, { message });
  return response.data;
};

export const assignComplaint = async (id, agentId) => {
  const response = await api.patch(`/agent/complaints/${id}/assign`, { agentId });
  return response.data;
};

// Statistics
export const getStatistics = async (params) => {
  const response = await api.get('/agent/statistics', { params });
  return response.data;
};