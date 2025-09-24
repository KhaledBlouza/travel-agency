// apps/api/src/controllers/ReservationController.js
import ReservationService from '../services/ReservationService.js';
import Reservation from '../models/Reservation.js'; // ADD THIS LINE
import { createHoldSchema, createReservationSchema, reservationQuerySchema } from '@travel-agency/config';
import { logAction } from '../services/AuditService.js'; // ADD THIS LINE TOO

export const createHold = async (req, res, next) => {
  try {
    const holdData = createHoldSchema.parse(req.body);
    const clientId = holdData.clientId || req.user._id;

    const result = await ReservationService.createHold(holdData, clientId);
    
    res.json({
      message: 'Réservation temporaire créée',
      ...result
    });
  } catch (error) {
    next(error);
  }
};

export const createReservation = async (req, res, next) => {
  try {
    const reservationData = createReservationSchema.parse(req.body);
    
    const reservation = await ReservationService.confirmReservation(
      reservationData.holdKey,
      reservationData,
      req.user._id
    );

    res.status(201).json({
      message: 'Réservation créée avec succès',
      reservation
    });
  } catch (error) {
    next(error);
  }
};

export const getReservations = async (req, res, next) => {
  try {
    const filters = reservationQuerySchema.parse(req.query);
    
    const result = await ReservationService.getReservations(
      req.user._id,
      req.user.role,
      filters
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getReservationDetails = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('clientId', 'email profile')
      .populate('agentId', 'email profile')
      .populate('paymentId');

    if (!reservation) {
      return res.status(404).json({
        message: 'Réservation non trouvée',
        code: 'RESERVATION_NOT_FOUND'
      });
    }

    // Check ownership
    if (req.user.role === 'client' && reservation.clientId._id.toString() !== req.user._id) {
      return res.status(403).json({
        message: 'Accès non autorisé',
        code: 'ACCESS_DENIED'
      });
    }

    res.json({ reservation });
  } catch (error) {
    next(error);
  }
};

export const cancelReservation = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        message: 'Réservation non trouvée',
        code: 'RESERVATION_NOT_FOUND'
      });
    }

    // Check ownership or agent/admin role
    if (req.user.role === 'client' && reservation.clientId.toString() !== req.user._id) {
      return res.status(403).json({
        message: 'Accès non autorisé',
        code: 'ACCESS_DENIED'
      });
    }

    if (!['pending_payment', 'confirmed'].includes(reservation.status)) {
      return res.status(400).json({
        message: 'Réservation ne peut pas être annulée',
        code: 'CANNOT_CANCEL'
      });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    await logAction({
      userId: req.user._id,
      action: 'CANCEL',
      resource: 'Reservation',
      resourceId: reservation._id,
      after: { status: 'cancelled', reason }
    });

    res.json({
      message: 'Réservation annulée',
      reservation
    });
  } catch (error) {
    next(error);
  }
};
