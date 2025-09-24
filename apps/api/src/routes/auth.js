// apps/api/src/routes/auth.js
import express from 'express';
import * as authController from '../controllers/AuthController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', requireAuth, authController.logout);
router.get('/profile', requireAuth, authController.getProfile);
router.patch('/profile', requireAuth, authController.updateProfile);

export default router;