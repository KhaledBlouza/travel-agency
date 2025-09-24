// apps/api/src/services/AuthService.js
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import User from '../models/User.js';
import RevokedToken from '../models/RevokedToken.js';
import { logAction } from './AuditService.js';

export class AuthService {
  static generateAccessToken(user) {
    const payload = {
      userId: user._id,
      role: user.role,
      jti: uuidv4()
    };

    const token = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m'
    });

    return { token, jti: payload.jti };
  }

  static generateRefreshToken(user) {
    const payload = {
      userId: user._id,
      type: 'refresh',
      jti: uuidv4()
    };

    const token = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
    });

    return { token, jti: payload.jti };
  }

  static async verifyRefreshToken(token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      
      // Check if token is revoked
      const isRevoked = await RevokedToken.findOne({ jti: decoded.jti });
      if (isRevoked) {
        throw new Error('Token révoqué');
      }

      return decoded;
    } catch (error) {
      throw new Error('Token refresh invalide');
    }
  }

  static async revokeToken(jti, userId, expiresAt) {
    await RevokedToken.create({
      jti,
      userId,
      expiresAt
    });
  }

  static async register(userData) {
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new Error('Un compte avec cet email existe déjà');
    }

    const user = await User.create(userData);
    
    await logAction({
      action: 'CREATE',
      resource: 'User',
      resourceId: user._id,
      after: { email: user.email, role: user.role }
    });

    return user;
  }

  static async login(email, password, req) {
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new Error('Email ou mot de passe incorrect');
    }

    if (user.status !== 'active') {
      throw new Error('Compte inactif. Contactez l\'administrateur.');
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    await logAction({
      userId: user._id,
      action: 'LOGIN',
      resource: 'User',
      resourceId: user._id,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    const accessTokenData = this.generateAccessToken(user);
    const refreshTokenData = this.generateRefreshToken(user);

    return {
      user,
      accessToken: accessTokenData.token,
      refreshToken: refreshTokenData.token,
      accessJti: accessTokenData.jti,
      refreshJti: refreshTokenData.jti
    };
  }

  static async logout(accessJti, refreshJti, userId) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await Promise.all([
      this.revokeToken(accessJti, userId, expiresAt),
      this.revokeToken(refreshJti, userId, expiresAt)
    ]);

    await logAction({
      userId,
      action: 'LOGOUT',
      resource: 'User',
      resourceId: userId
    });
  }
}

export default AuthService;