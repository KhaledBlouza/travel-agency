// apps/api/src/routes/admin.js
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import User from '../models/User.js';
import Reservation from '../models/Reservation.js';
import Payment from '../models/Payment.js';
import { getAuditLogs, logAction } from '../services/AuditService.js';
import { userQuerySchema, auditLogQuerySchema } from '@travel-agency/config';

const router = express.Router();

router.use(requireAuth, requireRole(['admin']));

// User management
router.get('/users', async (req, res, next) => {
  try {
    const filters = userQuerySchema.parse(req.query);
    const { role, status, page = 1, limit = 20, search } = filters;
    
    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { email: new RegExp(search, 'i') },
        { 'profile.firstName': new RegExp(search, 'i') },
        { 'profile.lastName': new RegExp(search, 'i') },
        { 'profile.companyName': new RegExp(search, 'i') }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/users/:id/approve', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        message: 'Utilisateur non trouvé',
        code: 'USER_NOT_FOUND'
      });
    }

    if (user.status !== 'pending') {
      return res.status(400).json({
        message: 'Utilisateur déjà traité',
        code: 'USER_ALREADY_PROCESSED'
      });
    }

    user.status = 'active';
    await user.save();

    await logAction({
      userId: req.user._id,
      action: 'APPROVE',
      resource: 'User',
      resourceId: user._id,
      before: { status: 'pending' },
      after: { status: 'active' }
    });

    res.json({
      message: 'Utilisateur approuvé',
      user
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/users/:id/suspend', async (req, res, next) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        message: 'Utilisateur non trouvé',
        code: 'USER_NOT_FOUND'
      });
    }

    const previousStatus = user.status;
    user.status = 'suspended';
    await user.save();

    await logAction({
      userId: req.user._id,
      action: 'UPDATE',
      resource: 'User',
      resourceId: user._id,
      before: { status: previousStatus },
      after: { status: 'suspended', reason }
    });

    res.json({
      message: 'Utilisateur suspendu',
      user
    });
  } catch (error) {
    next(error);
  }
});

// Reports and analytics
router.get('/reports', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    // Overview stats
    const [
      totalReservations,
      confirmedReservations,
      totalRevenue,
      totalPayments,
      userStats
    ] = await Promise.all([
      Reservation.countDocuments(dateFilter),
      Reservation.countDocuments({ ...dateFilter, status: 'confirmed' }),
      Payment.aggregate([
        { $match: { ...dateFilter, status: 'succeeded' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Payment.countDocuments({ ...dateFilter, status: 'succeeded' }),
      User.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ])
    ]);

    const revenue = totalRevenue[0]?.total || 0;
    const userStatsFormatted = userStats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    // Calculate conversion rate (dummy calculation)
    const conversionRate = totalReservations > 0 ? 
      Math.round((confirmedReservations / totalReservations) * 100) : 0;

    res.json({
      report: {
        overview: {
          totalReservations,
          confirmedReservations,
          totalRevenue: revenue,
          totalPayments,
          conversionRate
        },
        userStats: userStatsFormatted
      }
    });
  } catch (error) {
    next(error);
  }
});

// Audit logs
router.get('/audit-logs', async (req, res, next) => {
  try {
    const filters = auditLogQuerySchema.parse(req.query);
    const result = await getAuditLogs(filters);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;