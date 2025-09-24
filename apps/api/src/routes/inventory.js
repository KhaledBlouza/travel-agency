// apps/api/src/routes/inventory.js
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import InventoryHotel from '../models/InventoryHotel.js';
import InventoryCar from '../models/InventoryCar.js';
import InventoryFlight from '../models/InventoryFlight.js';
import Hotel from '../models/Hotel.js';
import CarRental from '../models/CarRental.js';
import Airline from '../models/Airline.js';
import { bulkInventoryUpdateSchema } from '@travel-agency/config';
import { logAction } from '../services/AuditService.js';

const router = express.Router();

router.use(requireAuth, requireRole(['supplier_hotel', 'supplier_rental', 'supplier_airline', 'admin']));

// Get hotel inventory
router.get('/hotel', async (req, res, next) => {
  try {
    const { startDate, endDate, hotelId, page = 1, limit = 100 } = req.query;
    
    const query = {};
    
    // Role-based filtering
    if (req.user.role === 'supplier_hotel') {
      const hotels = await Hotel.find({ supplierId: req.user._id }).select('_id');
      query.hotelId = { $in: hotels.map(h => h._id) };
    }
    
    if (hotelId) query.hotelId = hotelId;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const inventory = await InventoryHotel.find(query)
      .populate('hotelId', 'name')
      .sort({ date: 1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await InventoryHotel.countDocuments(query);

    res.json({
      inventory,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

// Update hotel inventory (bulk)
router.patch('/hotel', async (req, res, next) => {
  try {
    const { updates } = bulkInventoryUpdateSchema.parse(req.body);
    const results = [];

    for (const update of updates) {
      const { itemId: roomTypeId, date, dateRange, available, price } = update;
      
      // Verify ownership if supplier
      if (req.user.role === 'supplier_hotel') {
        const hotel = await Hotel.findOne({
          'roomTypes._id': roomTypeId,
          supplierId: req.user._id
        });
        
        if (!hotel) {
          results.push({
            roomTypeId,
            error: 'Room type non trouvé ou accès non autorisé'
          });
          continue;
        }
      }

      const dates = [];
      if (date) {
        dates.push(new Date(date));
      } else if (dateRange) {
        const start = new Date(dateRange.start);
        const end = new Date(dateRange.end);
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          dates.push(new Date(d));
        }
      }

      for (const targetDate of dates) {
        try {
          const updateData = {};
          if (available !== undefined) updateData.available = available;
          if (price !== undefined) updateData.price = price;

          await InventoryHotel.findOneAndUpdate(
            { roomTypeId, date: targetDate },
            updateData,
            { upsert: true, new: true }
          );

          results.push({
            roomTypeId,
            date: targetDate,
            success: true
          });
        } catch (error) {
          results.push({
            roomTypeId,
            date: targetDate,
            error: error.message
          });
        }
      }
    }

    await logAction({
      userId: req.user._id,
      action: 'UPDATE',
      resource: 'InventoryHotel',
      after: { updatesCount: updates.length }
    });

    res.json({
      message: 'Inventaire mis à jour',
      results
    });
  } catch (error) {
    next(error);
  }
});

// Similar routes for car and flight inventory...
router.get('/car', async (req, res, next) => {
  try {
    const { startDate, endDate, rentalId, page = 1, limit = 100 } = req.query;
    
    const query = {};
    
    if (req.user.role === 'supplier_rental') {
      const rentals = await CarRental.find({ supplierId: req.user._id }).select('_id');
      query.rentalId = { $in: rentals.map(r => r._id) };
    }
    
    if (rentalId) query.rentalId = rentalId;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const inventory = await InventoryCar.find(query)
      .populate('rentalId', 'name')
      .sort({ date: 1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await InventoryCar.countDocuments(query);

    res.json({
      inventory,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/flight', async (req, res, next) => {
  try {
    const { startDate, endDate, airlineId, page = 1, limit = 100 } = req.query;
    
    const query = {};
    
    if (req.user.role === 'supplier_airline') {
      const airlines = await Airline.find({ supplierId: req.user._id }).select('_id');
      query.airlineId = { $in: airlines.map(a => a._id) };
    }
    
    if (airlineId) query.airlineId = airlineId;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const inventory = await InventoryFlight.find(query)
      .populate('airlineId', 'name')
      .sort({ date: 1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await InventoryFlight.countDocuments(query);

    res.json({
      inventory,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

export default router;