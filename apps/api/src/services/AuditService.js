// apps/api/src/services/AuditService.js
import AuditLog from '../models/AuditLog.js';

export const logAction = async (data) => {
  try {
    await AuditLog.create({
      userId: data.userId,
      action: data.action,
      resource: data.resource,
      resourceId: data.resourceId,
      before: data.before,
      after: data.after,
      ip: data.ip,
      userAgent: data.userAgent,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Audit log error:', error);
    // Don't throw - audit logging should not break the main flow
  }
};

export const getAuditLogs = async (filters = {}) => {
  const {
    action,
    resource,
    userId,
    page = 1,
    limit = 50,
    startDate,
    endDate
  } = filters;

  const query = {};
  
  if (action) query.action = action;
  if (resource) query.resource = new RegExp(resource, 'i');
  if (userId) query.userId = userId;
  
  if (startDate || endDate) {
    query.timestamp = {};
    if (startDate) query.timestamp.$gte = new Date(startDate);
    if (endDate) query.timestamp.$lte = new Date(endDate);
  }

  const total = await AuditLog.countDocuments(query);
  const logs = await AuditLog.find(query)
    .populate('userId', 'email role')
    .sort({ timestamp: -1 })
    .limit(limit)
    .skip((page - 1) * limit);

  return {
    logs,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};