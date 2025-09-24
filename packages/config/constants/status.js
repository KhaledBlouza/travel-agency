// packages/config/constants/status.js
export const USER_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  BANNED: 'banned'
};

export const RESERVATION_STATUS = {
  PENDING_PAYMENT: 'pending_payment',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
  NO_SHOW: 'no_show'
};

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
};

export const COMPLAINT_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  WAITING_CLIENT: 'waiting_client',
  RESOLVED: 'resolved',
  CLOSED: 'closed'
};

export const COMPLAINT_CATEGORIES = {
  SERVICE_QUALITY: 'service_quality',
  BILLING: 'billing',
  CANCELLATION: 'cancellation',
  BOOKING_ISSUE: 'booking_issue',
  PRODUCT_ISSUE: 'product_issue',
  OTHER: 'other'
};

export const PRODUCT_TYPES = {
  HOTEL: 'hotel',
  CAR: 'car',
  FLIGHT: 'flight',
  PACKAGE: 'package'
};