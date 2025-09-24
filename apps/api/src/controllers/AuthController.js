// apps/api/src/controllers/AuthController.js
import User from '../models/User.js'; // MISSING IMPORT - This was causing the 500 error
import AuthService from '../services/AuthService.js';
import { registerSchema, loginSchema } from '@travel-agency/config';

export const register = async (req, res, next) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    const user = await AuthService.register(validatedData);
    
    res.status(201).json({
      message: 'Compte créé avec succès',
      user
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const result = await AuthService.login(email, password, req);
    
    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      message: 'Connexion réussie',
      accessToken: result.accessToken,
      user: result.user
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({
        message: 'Refresh token requis',
        code: 'MISSING_REFRESH_TOKEN'
      });
    }

    const decoded = await AuthService.verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.userId);
    
    if (!user || user.status !== 'active') {
      return res.status(401).json({
        message: 'Utilisateur invalide',
        code: 'INVALID_USER'
      });
    }

    // Revoke old tokens
    await AuthService.revokeToken(decoded.jti, user._id, new Date(decoded.exp * 1000));

    // Generate new tokens
    const accessTokenData = AuthService.generateAccessToken(user);
    const refreshTokenData = AuthService.generateRefreshToken(user);

    res.cookie('refreshToken', refreshTokenData.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({
      accessToken: accessTokenData.token,
      user
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      const decoded = await AuthService.verifyRefreshToken(refreshToken);
      await AuthService.logout(req.tokenData.jti, decoded.jti, req.user._id);
    }

    res.clearCookie('refreshToken');
    res.json({ message: 'Déconnexion réussie' });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res) => {
  res.json({ user: req.user });
};

export const updateProfile = async (req, res, next) => {
  try {
    const updates = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profil mis à jour',
      user
    });
  } catch (error) {
    next(error);
  }
};