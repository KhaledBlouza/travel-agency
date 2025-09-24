// apps/api/src/controllers/PaymentController.js
import { v4 as uuidv4 } from 'uuid';
import Payment from '../models/Payment.js';
import Reservation from '../models/Reservation.js';
import { processPaymentSchema } from '@travel-agency/config';
import { logAction } from '../services/AuditService.js';

export const processPayment = async (req, res, next) => {
  try {
    const idempotencyKey = req.headers['idempotency-key'];
    if (!idempotencyKey) {
      return res.status(400).json({
        message: 'Idempotency-Key header requis',
        code: 'MISSING_IDEMPOTENCY_KEY'
      });
    }

    // Check if payment already processed
    const existingPayment = await Payment.findOne({ idempotencyKey });
    if (existingPayment) {
      return res.json({
        message: 'Paiement déjà traité',
        payment: existingPayment
      });
    }

    const paymentData = processPaymentSchema.parse(req.body);
    const { reservationId, amount, currency = 'TND', method = 'credit_card' } = paymentData;

    const reservation = await Reservation.findById(reservationId);
    if (!reservation) {
      return res.status(404).json({
        message: 'Réservation non trouvée',
        code: 'RESERVATION_NOT_FOUND'
      });
    }

    // Verify amount matches reservation total
    if (Math.abs(amount - reservation.pricing.total) > 0.01) {
      return res.status(422).json({
        message: 'Montant incorrect',
        code: 'AMOUNT_MISMATCH',
        details: {
          expected: reservation.pricing.total,
          received: amount
        }
      });
    }

    // Check ownership
    if (req.user.role === 'client' && reservation.clientId.toString() !== req.user._id) {
      return res.status(403).json({
        message: 'Accès non autorisé',
        code: 'ACCESS_DENIED'
      });
    }

    // Create payment record
    const payment = await Payment.create({
      reservationId,
      idempotencyKey,
      amount,
      currency,
      method,
      status: 'processing',
      transactionId: uuidv4(),
      processedAt: new Date()
    });

    // Simulate payment processing
    setTimeout(async () => {
      try {
        // 90% success rate for demo
        const success = Math.random() > 0.1;
        
        payment.status = success ? 'succeeded' : 'failed';
        if (!success) {
          payment.metadata.failureReason = 'Insufficient funds';
        }
        await payment.save();

        if (success) {
          reservation.status = 'confirmed';
          reservation.paymentId = payment._id;
          await reservation.save();
        }

        await logAction({
          userId: req.user._id,
          action: 'PAYMENT',
          resource: 'Payment',
          resourceId: payment._id,
          after: {
            status: payment.status,
            amount: payment.amount,
            reservationId: reservation._id
          }
        });
      } catch (error) {
        console.error('Payment processing error:', error);
      }
    }, 2000);

    res.json({
      message: 'Paiement en cours de traitement',
      payment: {
        id: payment._id,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        transactionId: payment.transactionId
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getPaymentStatus = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('reservationId', 'reservationNumber clientId');

    if (!payment) {
      return res.status(404).json({
        message: 'Paiement non trouvé',
        code: 'PAYMENT_NOT_FOUND'
      });
    }

    // Check ownership
    if (req.user.role === 'client' && 
        payment.reservationId.clientId.toString() !== req.user._id) {
      return res.status(403).json({
        message: 'Accès non autorisé',
        code: 'ACCESS_DENIED'
      });
    }

    res.json({ payment });
  } catch (error) {
    next(error);
  }
};