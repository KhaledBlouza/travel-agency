// apps/web/src/services/admin.js
import api from './api';

export const getUsers = async (params) => {
  const response = await api.get('/admin/users', { params });
  return response.data;
};

export const approveUser = async (userId) => {
  const response = await api.patch(`/admin/users/${userId}/approve`);
  return response.data;
};

export const suspendUser = async (userId, reason) => {
  const response = await api.patch(`/admin/users/${userId}/suspend`, { reason });
  return response.data;
};

export const getReports = async (params) => {
  const response = await api.get('/admin/reports', { params });
  return response.data;
};

export const getAuditLogs = async (params) => {
  const response = await api.get('/admin/audit-logs', { params });
  return response.data;
};

export const getPackages = async (params) => {
  const response = await api.get('/packages', { params });
  return response.data;
};

export const createPackage = async (packageData) => {
  const response = await api.post('/packages', packageData);
  return response.data;
};

export const updatePackage = async (id, packageData) => {
  const response = await api.patch(`/packages/${id}`, packageData);
  return response.data;
};

export const deletePackage = async (id) => {
  const response = await api.delete(`/packages/${id}`);
  return response.data;
};
