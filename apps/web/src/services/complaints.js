// apps/web/src/services/complaints.js
import api from './api';

export const getComplaints = async (params) => {
  const response = await api.get('/complaints', { params });
  return response.data;
};

export const getComplaintDetails = async (id) => {
  const response = await api.get(`/complaints/${id}`);
  return response.data;
};

export const createComplaint = async (complaintData) => {
  const response = await api.post('/complaints', complaintData);
  return response.data;
};

export const updateComplaint = async (id, updateData) => {
  const response = await api.patch(`/complaints/${id}`, updateData);
  return response.data;
};