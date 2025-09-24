// apps/api/src/services/ReservationService.js
import { v4 as uuidv4 } from 'uuid';
import ReservationHold from '../models/ReservationHold.js';
import Reservation from '../models/Reservation.js';
import InventoryHotel from '../models/InventoryHotel.js';
import InventoryCar from '../models/InventoryCar.js';
import InventoryFlight from '../models/InventoryFlight.js';
import Hotel from '../models/Hotel.js';
import CarRental from '../models/CarRental.js';
import Airline from '../models/Airline.js';
import { logAction } from './AuditService.js';

export class ReservationService {
  static async createHold(holdData, clientId) {
    const {
      productType,
      productId,
      itemId,
      dates,
      details = {}
    } = holdData;

    // Verify product exists and calculate pricing
    const pricing = await this.calculatePricing(productType, productId, itemId, dates, details);
    
    // Create hold with TTL
    const holdKey = uuidv4();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    const hold = await ReservationHold.create({
      holdKey,
      clientId,
      productType,
      productId,
      itemId,
      dates,
      details,
      pricing,
      expiresAt
    });

    await logAction({
      userId: clientId,
      action: 'CREATE',
      resource: 'ReservationHold',
      resourceId: hold._id,
      after: { holdKey, productType, productId }
    });

    return {
      holdKey,
      expiresAt,
      pricing
    };
  }

  static async calculatePricing(productType, productId, itemId, dates, details) {
    const startDate = new Date(dates.start);
    const endDate = new Date(dates.end);
    let basePrice = 0;
    let nights = 0;
    let days = 0;

    switch (productType) {
      case 'hotel':
        nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        const hotel = await Hotel.findById(productId);
        if (!hotel) throw new Error('Hôtel non trouvé');
        
        const roomType = hotel.roomTypes.id(itemId);
        if (!roomType) throw new Error('Type de chambre non trouvé');

        // Get inventory pricing for each night
        for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
          const inventory = await InventoryHotel.findOne({
            roomTypeId: itemId,
            date: d
          });
          basePrice += inventory ? inventory.price : roomType.basePrice;
        }
        break;

      case 'car':
        days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        const rental = await CarRental.findById(productId);
        if (!rental) throw new Error('Location non trouvée');
        
        const carType = rental.carTypes.id(itemId);
        if (!carType) throw new Error('Type de voiture non trouvé');

        for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
          const inventory = await InventoryCar.findOne({
            carTypeId: itemId,
            date: d
          });
          basePrice += inventory ? inventory.price : carType.basePrice;
        }
        break;

      case 'flight':
        const airline = await Airline.findById(productId);
        if (!airline) throw new Error('Compagnie non trouvée');
        
        const flight = airline.flights.id(itemId);
        if (!flight) throw new Error('Vol non trouvé');

        const inventory = await InventoryFlight.findOne({
          flightId: itemId,
          date: startDate,
          classCode: details.classCode || 'Y'
        });
        
        if (!inventory || inventory.available < (details.passengers || 1)) {
          throw new Error('Vol non disponible');
        }
        
        basePrice = inventory.price * (details.passengers || 1);
        break;

      default:
        throw new Error('Type de produit non supporté');
    }

    const taxes = Math.round(basePrice * 0.15 * 100) / 100; // 15% taxes
    const total = basePrice + taxes;

    return {
      basePrice,
      taxes,
      total,
      currency: 'TND'
    };
  }

  static async confirmReservation(holdKey, reservationData, userId) {
    const hold = await ReservationHold.findOne({ holdKey });
    
    if (!hold) {
      throw new Error('Réservation temporaire non trouvée');
    }

    if (hold.expiresAt < new Date()) {
      throw new Error('Réservation temporaire expirée');
    }

    if (hold.clientId.toString() !== userId) {
      throw new Error('Réservation temporaire non autorisée');
    }

    // Re-verify pricing to prevent manipulation
    const currentPricing = await this.calculatePricing(
      hold.productType,
      hold.productId,
      hold.itemId,
      hold.dates,
      hold.details
    );

    if (Math.abs(currentPricing.total - hold.pricing.total) > 0.01) {
      throw new Error('Prix modifié, veuillez relancer la réservation');
    }

    // Create reservation
    const reservation = await Reservation.create({
      clientId: userId,
      productType: hold.productType,
      productId: hold.productId,
      itemId: hold.itemId,
      dates: hold.dates,
      travelers: reservationData.travelers,
      pricing: hold.pricing,
      specialRequests: reservationData.specialRequests,
      contactPhone: reservationData.contactPhone,
      policySnapshot: {
        cancellation: 'Annulation gratuite jusqu\'à 24h avant',
        modification: 'Modification payante selon conditions',
        terms: 'Conditions générales applicables'
      }
    });

    // Remove hold
    await ReservationHold.deleteOne({ _id: hold._id });

    await logAction({
      userId,
      action: 'CREATE',
      resource: 'Reservation',
      resourceId: reservation._id,
      after: {
        reservationNumber: reservation.reservationNumber,
        productType: reservation.productType,
        total: reservation.pricing.total
      }
    });

    return reservation;
  }

  static async getReservations(userId, userRole, filters = {}) {
    const {
      status,
      productType,
      page = 1,
      limit = 20,
      startDate,
      endDate
    } = filters;

    const query = {};

    // Role-based filtering
    if (userRole === 'client') {
      query.clientId = userId;
    } else if (userRole === 'agent') {
      // Agents can see all reservations
    } else if (userRole.startsWith('supplier_')) {
      // Suppliers see only their related reservations
      query.supplierId = userId; // This would need to be added via populate
    }

    if (status) query.status = status;
    if (productType) query.productType = productType;
    
    if (startDate || endDate) {
      query['dates.start'] = {};
      if (startDate) query['dates.start'].$gte = new Date(startDate);
      if (endDate) query['dates.start'].$lte = new Date(endDate);
    }

    const total = await Reservation.countDocuments(query);
    const reservations = await Reservation.find(query)
      .populate('clientId', 'email profile')
      .populate('agentId', 'email profile')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    return {
      reservations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
}

export default ReservationService;