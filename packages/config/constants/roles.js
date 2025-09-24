// packages/config/constants/roles.js
export const USER_ROLES = {
  CLIENT: 'client',
  AGENT: 'agent',
  ADMIN: 'admin',
  SUPPLIER_HOTEL: 'supplier_hotel',
  SUPPLIER_RENTAL: 'supplier_rental',
  SUPPLIER_AIRLINE: 'supplier_airline'
};

export const SUPPLIER_ROLES = [
  USER_ROLES.SUPPLIER_HOTEL,
  USER_ROLES.SUPPLIER_RENTAL,
  USER_ROLES.SUPPLIER_AIRLINE
];

export const STAFF_ROLES = [
  USER_ROLES.AGENT,
  USER_ROLES.ADMIN
];