// apps/api/src/controllers/SearchController.js
import Hotel from '../models/Hotel.js';
import CarRental from '../models/CarRental.js';
import Airline from '../models/Airline.js';
import Package from '../models/Package.js';
import InventoryHotel from '../models/InventoryHotel.js';
import InventoryCar from '../models/InventoryCar.js';
import InventoryFlight from '../models/InventoryFlight.js';
import { hotelSearchSchema, carSearchSchema, flightSearchSchema, packageSearchSchema } from '@travel-agency/config';

export const searchHotels = async (req, res, next) => {
  try {
    const params = hotelSearchSchema.parse(req.query);
    const {
      destination,
      checkin,
      checkout,
      guests = 1,
      page = 1,
      limit = 20,
      minPrice,
      maxPrice,
      stars,
      amenities
    } = params;

    const query = { status: 'active' };
    
    if (destination) {
      query['address.city'] = new RegExp(destination, 'i');
    }
    
    if (stars) {
      query.stars = Array.isArray(stars) ? { $in: stars } : stars;
    }
    
    if (amenities) {
      query.amenities = { $in: Array.isArray(amenities) ? amenities : [amenities] };
    }

    let hotels = await Hotel.find(query)
      .populate('supplierId', 'profile')
      .limit(limit)
      .skip((page - 1) * limit);

    // Add pricing info if dates provided
    if (checkin && checkout) {
      hotels = await Promise.all(hotels.map(async (hotel) => {
        const hotelObj = hotel.toObject();
        
        // Calculate pricing for each room type
        hotelObj.roomTypes = await Promise.all(hotelObj.roomTypes.map(async (roomType) => {
          if (roomType.maxOccupancy >= guests) {
            const pricing = await calculateHotelPricing(roomType._id, checkin, checkout);
            return { ...roomType, pricing };
          }
          return roomType;
        }));

        // Find lowest price
        const prices = hotelObj.roomTypes
          .filter(rt => rt.pricing)
          .map(rt => rt.pricing.totalPrice);
        
        if (prices.length > 0) {
          hotelObj.lowestPrice = Math.min(...prices);
        }

        return hotelObj;
      }));

      // Filter by price if specified
      if (minPrice || maxPrice) {
        hotels = hotels.filter(hotel => {
          if (!hotel.lowestPrice) return false;
          if (minPrice && hotel.lowestPrice < minPrice) return false;
          if (maxPrice && hotel.lowestPrice > maxPrice) return false;
          return true;
        });
      }
    }

    const total = await Hotel.countDocuments(query);

    res.json({
      hotels,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const searchCars = async (req, res, next) => {
  try {
    const params = carSearchSchema.parse(req.query);
    const {
      pickup,
      dropoff,
      pickupDate,
      dropoffDate,
      page = 1,
      limit = 20,
      category,
      transmission,
      fuel,
      minPrice,
      maxPrice
    } = params;

    const query = { status: 'active' };
    
    if (pickup) {
      query['address.city'] = new RegExp(pickup, 'i');
    }

    let rentals = await CarRental.find(query)
      .populate('supplierId', 'profile')
      .limit(limit)
      .skip((page - 1) * limit);

    // Add pricing and filtering
    if (pickupDate && dropoffDate) {
      rentals = await Promise.all(rentals.map(async (rental) => {
        const rentalObj = rental.toObject();
        
        rentalObj.carTypes = await Promise.all(rentalObj.carTypes.map(async (carType) => {
          // Apply filters
          if (category && carType.category !== category) return null;
          if (transmission && carType.transmission !== transmission) return null;
          if (fuel && carType.fuel !== fuel) return null;

          const pricing = await calculateCarPricing(carType._id, pickupDate, dropoffDate);
          return { ...carType, pricing };
        }));

        // Remove filtered out car types
        rentalObj.carTypes = rentalObj.carTypes.filter(Boolean);
        
        if (rentalObj.carTypes.length === 0) return null;

        // Find lowest price
        const prices = rentalObj.carTypes.map(ct => ct.pricing.totalPrice);
        rentalObj.lowestPrice = Math.min(...prices);

        return rentalObj;
      }));

      rentals = rentals.filter(Boolean);

      // Filter by price
      if (minPrice || maxPrice) {
        rentals = rentals.filter(rental => {
          if (minPrice && rental.lowestPrice < minPrice) return false;
          if (maxPrice && rental.lowestPrice > maxPrice) return false;
          return true;
        });
      }
    }

    const total = await CarRental.countDocuments(query);

    res.json({
      rentals,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const searchFlights = async (req, res, next) => {
  try {
    const params = flightSearchSchema.parse(req.query);
    const {
      from,
      to,
      departure,
      classCode = 'Y',
      passengers = 1,
      page = 1,
      limit = 20
    } = params;

    // Find airlines with matching flights
    const airlines = await Airline.find({ status: 'active' });
    let flights = [];

    for (const airline of airlines) {
      for (const flight of airline.flights) {
        if (flight.route.from === from && flight.route.to === to) {
          // Check availability and pricing
          const inventory = await InventoryFlight.findOne({
            flightId: flight._id,
            date: new Date(departure),
            classCode
          });

          if (inventory && inventory.available >= passengers) {
            flights.push({
              id: flight._id,
              airline: {
                name: airline.name,
                code: airline.code,
                logo: airline.logo
              },
              flightNumber: flight.flightNumber,
              route: flight.route,
              schedule: flight.schedule,
              aircraft: flight.aircraft,
              pricing: {
                classCode,
                pricePerPassenger: inventory.price,
                totalPrice: inventory.price * passengers,
                currency: inventory.currency
              },
              availability: {
                available: inventory.available,
                passengers
              }
            });
          }
        }
      }
    }

    // Sort by price
    flights.sort((a, b) => a.pricing.totalPrice - b.pricing.totalPrice);

    // Pagination
    const total = flights.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    flights = flights.slice(startIndex, endIndex);

    res.json({
      flights,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const searchPackages = async (req, res, next) => {
  try {
    const params = packageSearchSchema.parse(req.query);
    const {
      destination,
      startDate,
      endDate,
      type,
      page = 1,
      limit = 20
    } = params;

    const query = { 
      status: 'active',
      validUntil: { $gte: new Date() }
    };
    
    if (destination) {
      query.destination = new RegExp(destination, 'i');
    }

    if (type) {
      query['products.type'] = type;
    }

    const packages = await Package.find(query)
      .limit(limit)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Package.countDocuments(query);

    res.json({
      packages,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getHotelDetails = async (req, res, next) => {
  try {
    const hotel = await Hotel.findById(req.params.id)
      .populate('supplierId', 'profile');
    
    if (!hotel) {
      return res.status(404).json({
        message: 'Hôtel non trouvé',
        code: 'HOTEL_NOT_FOUND'
      });
    }

    res.json({ hotel });
  } catch (error) {
    next(error);
  }
};

export const getCarDetails = async (req, res, next) => {
  try {
    const rental = await CarRental.findById(req.params.id)
      .populate('supplierId', 'profile');
    
    if (!rental) {
      return res.status(404).json({
        message: 'Location non trouvée',
        code: 'RENTAL_NOT_FOUND'
      });
    }

    res.json({ rental });
  } catch (error) {
    next(error);
  }
};

export const getFlightDetails = async (req, res, next) => {
  try {
    const airline = await Airline.findById(req.params.id)
      .populate('supplierId', 'profile');
    
    if (!airline) {
      return res.status(404).json({
        message: 'Compagnie non trouvée',
        code: 'AIRLINE_NOT_FOUND'
      });
    }

    res.json({ airline });
  } catch (error) {
    next(error);
  }
};

export const getPackageDetails = async (req, res, next) => {
  try {
    const packageItem = await Package.findById(req.params.id);
    
    if (!packageItem) {
      return res.status(404).json({
        message: 'Package non trouvé',
        code: 'PACKAGE_NOT_FOUND'
      });
    }

    res.json({ package: packageItem });
  } catch (error) {
    next(error);
  }
};

// Helper functions
async function calculateHotelPricing(roomTypeId, checkin, checkout) {
  const startDate = new Date(checkin);
  const endDate = new Date(checkout);
  let totalPrice = 0;
  const nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));

  for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
    const inventory = await InventoryHotel.findOne({
      roomTypeId,
      date: d
    });
    totalPrice += inventory ? inventory.price : 100; // fallback price
  }

  return {
    pricePerNight: totalPrice / nights,
    totalPrice,
    nights,
    currency: 'TND'
  };
}

async function calculateCarPricing(carTypeId, pickupDate, dropoffDate) {
  const startDate = new Date(pickupDate);
  const endDate = new Date(dropoffDate);
  let totalPrice = 0;
  const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));

  for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
    const inventory = await InventoryCar.findOne({
      carTypeId,
      date: d
    });
    totalPrice += inventory ? inventory.price : 50; // fallback price
  }

  return {
    pricePerDay: totalPrice / days,
    totalPrice,
    days,
    currency: 'TND'
  };
}
