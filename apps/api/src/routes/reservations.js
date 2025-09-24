// apps/api/src/routes/reservations.js
import express from 'express';
import * as reservationController from '../controllers/ReservationController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.post('/hold', reservationController.createHold);
router.post('/', reservationController.createReservation);
router.get('/', reservationController.getReservations);
router.get('/:id', reservationController.getReservationDetails);
router.patch('/:id/cancel', reservationController.cancelReservation);
// Agent/Admin routes
router.patch('/:id/confirm', requireRole(['agent', 'admin']), async (req, res, next) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status: 'confirmed' },
      { new: true }
    );

    if (!reservation) {
      return res.status(404).json({
        message: 'Réservation non trouvée',
        code: 'RESERVATION_NOT_FOUND'
      });
    }

    res.json({
      message: 'Réservation confirmée',
      reservation
    });
  } catch (error) {
    next(error);
  }
});

export default router;
