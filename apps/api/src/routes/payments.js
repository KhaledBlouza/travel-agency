// apps/api/src/routes/payments.js
import express from 'express';
import * as paymentController from '../controllers/PaymentController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.post('/', paymentController.processPayment);
router.get('/:id', paymentController.getPaymentStatus);

export default router;