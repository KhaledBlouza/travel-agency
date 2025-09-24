// apps/api/src/routes/complaints.js
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import Complaint from '../models/Complaint.js';
import { createComplaintSchema, updateComplaintSchema, complaintQuerySchema } from '@travel-agency/config';
import { logAction } from '../services/AuditService.js';

const router = express.Router();

router.use(requireAuth);

// Client routes
router.post('/', requireRole(['client']), async (req, res, next) => {
  try {
    const complaintData = createComplaintSchema.parse(req.body);
    
    const complaint = await Complaint.create({
      ...complaintData,
      clientId: req.user._id,
      messages: [{
        content: complaintData.description,
        authorId: req.user._id,
        authorType: 'client'
      }]
    });

    await logAction({
      userId: req.user._id,
      action: 'CREATE',
      resource: 'Complaint',
      resourceId: complaint._id,
      after: { category: complaint.category, subject: complaint.subject }
    });

    res.status(201).json({
      message: 'Réclamation créée',
      complaint
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const filters = complaintQuerySchema.parse(req.query);
    const { page = 1, limit = 20 } = filters;
    
    const query = {};
    
    // Role-based filtering
    if (req.user.role === 'client') {
      query.clientId = req.user._id;
    } else if (req.user.role === 'agent') {
      if (filters.assignedAgent) {
        query.assignedAgent = filters.assignedAgent;
      }
    }
    
    if (filters.status) query.status = filters.status;
    if (filters.category) query.category = filters.category;
    if (filters.priority) query.priority = filters.priority;

    const complaints = await Complaint.find(query)
      .populate('clientId', 'email profile')
      .populate('assignedAgent', 'email profile')
      .populate('reservationId', 'reservationNumber')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await Complaint.countDocuments(query);

    res.json({
      complaints,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('clientId', 'email profile')
      .populate('assignedAgent', 'email profile')
      .populate('reservationId', 'reservationNumber')
      .populate('messages.authorId', 'email profile');

    if (!complaint) {
      return res.status(404).json({
        message: 'Réclamation non trouvée',
        code: 'COMPLAINT_NOT_FOUND'
      });
    }

    // Check access rights
    if (req.user.role === 'client' && complaint.clientId._id.toString() !== req.user._id) {
      return res.status(403).json({
        message: 'Accès non autorisé',
        code: 'ACCESS_DENIED'
      });
    }

    res.json({ complaint });
  } catch (error) {
    next(error);
  }
});

// Agent/Admin routes
router.patch('/:id', requireRole(['agent', 'admin']), async (req, res, next) => {
  try {
    const updateData = updateComplaintSchema.parse(req.body);
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        message: 'Réclamation non trouvée',
        code: 'COMPLAINT_NOT_FOUND'
      });
    }

    // Update status and assignment
    if (updateData.status) complaint.status = updateData.status;
    if (updateData.assignedAgent) complaint.assignedAgent = updateData.assignedAgent;

    // Add message if provided
    if (updateData.message) {
      complaint.messages.push({
        content: updateData.message.content,
        authorId: req.user._id,
        authorType: req.user.role,
        attachments: updateData.message.attachments || []
      });
    }

    // Add resolution if provided
    if (updateData.resolution) {
      complaint.resolution = {
        ...updateData.resolution,
        resolvedBy: req.user._id,
        resolvedAt: new Date()
      };
      complaint.status = 'resolved';
    }

    await complaint.save();

    await logAction({
      userId: req.user._id,
      action: 'UPDATE',
      resource: 'Complaint',
      resourceId: complaint._id,
      after: { status: complaint.status }
    });

    res.json({
      message: 'Réclamation mise à jour',
      complaint
    });
  } catch (error) {
    next(error);
  }
});

export default router;