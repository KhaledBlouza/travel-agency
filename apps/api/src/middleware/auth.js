// apps/api/src/middleware/auth.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import RevokedToken from '../models/RevokedToken.js';

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Token d\'accès requis',
        code: 'MISSING_TOKEN'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    // Check if token is revoked
    const isRevoked = await RevokedToken.findOne({ jti: decoded.jti });
    if (isRevoked) {
      return res.status(401).json({
        message: 'Token révoqué',
        code: 'REVOKED_TOKEN'
      });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        message: 'Utilisateur non trouvé',
        code: 'USER_NOT_FOUND'
      });
    }

    if (user.status !== 'active') {
      return res.status(401).json({
        message: 'Compte inactif',
        code: 'ACCOUNT_INACTIVE'
      });
    }

    req.user = user;
    req.tokenData = decoded;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        message: 'Token invalide',
        code: 'INVALID_TOKEN'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Token expiré',
        code: 'EXPIRED_TOKEN'
      });
    }
    next(error);
  }
};

export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication requise',
        code: 'AUTH_REQUIRED'
      });
    }

    const userRoles = Array.isArray(roles) ? roles : [roles];
    if (!userRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Accès non autorisé',
        code: 'INSUFFICIENT_PERMISSIONS'
      });
    }

    next();
  };
};

export const requireOwnership = (resourceField = 'supplierId') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication requise',
        code: 'AUTH_REQUIRED'
      });
    }

    // Admin bypass ownership check
    if (req.user.role === 'admin') {
      return next();
    }

    // Will be checked in the actual route handler where we have access to the resource
    req.ownershipField = resourceField;
    next();
  };
};