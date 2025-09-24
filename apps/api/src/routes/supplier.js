// apps/api/src/routes/supplier.js
import express from 'express';
import { requireAuth, requireRole, requireOwnership } from '../middleware/auth.js';
import Hotel from '../models/Hotel.js';
import CarRental from '../models/CarRental.js';
import Airline from '../models/Airline.js';
import Reservation from '../models/Reservation.js';
import { createListingSchema, updateListingSchema, supplierQuerySchema } from '@travel-agency/config';
import { logAction } from '../services/AuditService.js';

const router = express.Router();

router.use(requireAuth, requireRole(['supplier_hotel', 'supplier_rental', 'supplier_airline']));

// Get supplier's listings
router.get('/listings', async (req, res, next) => {
  try {
    const filters = supplierQuerySchema.parse(req.query);
    const { status, page = 1, limit = 20 } = filters;
    
    const query = { supplierId: req.user._id };
    if (status) query.status = status;

    let Model;
    switch (req.user.role) {
      case 'supplier_hotel': Model = Hotel; break;
      case 'supplier_rental': Model = CarRental; break;
      case 'supplier_airline': Model = Airline; break;
      default: 
        return res.status(400).json({
          message: 'Type de supplier non supporté',
          code: 'UNSUPPORTED_SUPPLIER_TYPE'
        });
    }

    const listings = await Model.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await Model.countDocuments(query);

    res.json({
      listings,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

// Create new listing
router.post('/listings', async (req, res, next) => {
  try {
    const listingData = createListingSchema.parse(req.body);
    
    let Model;
    switch (req.user.role) {
      case 'supplier_hotel': Model = Hotel; break;
      case 'supplier_rental': Model = CarRental; break;
      case 'supplier_airline': Model = Airline; break;
      default: 
        return res.status(400).json({
          message: 'Type de supplier non supporté',
          code: 'UNSUPPORTED_SUPPLIER_TYPE'
        });
    }

    const listing = await Model.create({
      ...listingData,
      supplierId: req.user._id
    });

    await logAction({
      userId: req.user._id,
      action: 'CREATE',
      resource: Model.modelName,
      resourceId: listing._id,
      after: { name: listing.name, status: listing.status }
    });

    res.status(201).json({
      message: 'Listing créé avec succès',
      listing
    });
  } catch (error) {
    next(error);
  }
});

// Update listing
router.patch('/listings/:id', async (req, res, next) => {
  try {
    const updateData = updateListingSchema.parse(req.body);
    
    let Model;
    switch (req.user.role) {
      case 'supplier_hotel': Model = Hotel; break;
      case 'supplier_rental': Model = CarRental; break;
      case 'supplier_airline': Model = Airline; break;
      default: 
        return res.status(400).json({
          message: 'Type de supplier non supporté',
          code: 'UNSUPPORTED_SUPPLIER_TYPE'
        });
    }

    const listing = await Model.findOne({
      _id: req.params.id,
      supplierId: req.user._id
    });

    if (!listing) {
      return res.status(404).json({
        message: 'Listing non trouvé',
        code: 'LISTING_NOT_FOUND'
      });
    }

    const updatedListing = await Model.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    await logAction({
      userId: req.user._id,
      action: 'UPDATE',
      resource: Model.modelName,
      resourceId: listing._id,
      after: updateData
    });

    res.json({
      message: 'Listing mis à jour',
      listing: updatedListing
    });
  } catch (error) {
    next(error);
  }
});

// Delete listing (soft delete)
router.delete('/listings/:id', async (req, res, next) => {
  try {
    let Model;
    switch (req.user.role) {
      case 'supplier_hotel': Model = Hotel; break;
      case 'supplier_rental': Model = CarRental; break;
      case 'supplier_airline': Model = Airline; break;
      default: 
        return res.status(400).json({
          message: 'Type de supplier non supporté',
          code: 'UNSUPPORTED_SUPPLIER_TYPE'
        });
    }

    const listing = await Model.findOneAndUpdate(
      { _id: req.params.id, supplierId: req.user._id },
      { deletedAt: new Date() },
      { new: true }
    );

    if (!listing) {
      return res.status(404).json({
        message: 'Listing non trouvé',
        code: 'LISTING_NOT_FOUND'
      });
    }

    await logAction({
      userId: req.user._id,
      action: 'DELETE',
      resource: Model.modelName,
      resourceId: listing._id
    });

    res.json({ message: 'Listing supprimé' });
  } catch (error) {
    next(error);
  }
});

// Get supplier's reservations
router.get('/reservations', async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20, startDate, endDate } = req.query;
    
    // Find reservations related to supplier's products
    let productIds = [];
    
    switch (req.user.role) {
      case 'supplier_hotel':
        const hotels = await Hotel.find({ supplierId: req.user._id }).select('_id');
        productIds = hotels.map(h => h._id);
        break;
      case 'supplier_rental':
        const rentals = await CarRental.find({ supplierId: req.user._id }).select('_id');
        productIds = rentals.map(r => r._id);
        break;
      case 'supplier_airline':
        const airlines = await Airline.find({ supplierId: req.user._id }).select('_id');
        productIds = airlines.map(a => a._id);
        break;
    }

    const query = {
      productId: { $in: productIds },
      productType: req.user.role.replace('supplier_', '')
    };
    
    if (status) query.status = status;
    if (startDate || endDate) {
      query['dates.start'] = {};
      if (startDate) query['dates.start'].$gte = new Date(startDate);
      if (endDate) query['dates.start'].$lte = new Date(endDate);
    }

    const reservations = await Reservation.find(query)
      .populate('clientId', 'email profile')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await Reservation.countDocuments(query);

    res.json({
      reservations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
