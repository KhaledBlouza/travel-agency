// apps/api/src/seeds/index.js
import mongoose from 'mongoose';
import connectDB from '../config/database.js';
import User from '../models/User.js';
import Hotel from '../models/Hotel.js';
import CarRental from '../models/CarRental.js';
import Airline from '../models/Airline.js';
import Package from '../models/Package.js';
import InventoryHotel from '../models/InventoryHotel.js';
import InventoryCar from '../models/InventoryCar.js';
import InventoryFlight from '../models/InventoryFlight.js';

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    await connectDB();
    
    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Hotel.deleteMany({}),
      CarRental.deleteMany({}),
      Airline.deleteMany({}),
      Package.deleteMany({}),
      InventoryHotel.deleteMany({}),
      InventoryCar.deleteMany({}),
      InventoryFlight.deleteMany({})
    ]);

    // Create users
    console.log('👥 Creating users...');
    const users = await User.create([
      {
        email: 'admin@travelagency.local',
        password: 'AdminTest123!',
        role: 'admin',
        status: 'active',
        profile: {
          firstName: 'Admin',
          lastName: 'System'
        }
      },
      {
        email: 'agent@travelagency.local',
        password: 'AgentTest123!',
        role: 'agent',
        status: 'active',
        profile: {
          firstName: 'Agent',
          lastName: 'Travel'
        }
      },
      {
        email: 'hotel@grandhotel.local',
        password: 'HotelTest123!',
        role: 'supplier_hotel',
        status: 'active',
        profile: {
          companyName: 'Grand Hôtel Tunis',
          contactPerson: 'Manager Hôtel'
        }
      },
      {
        email: 'rental@bestcars.local',
        password: 'RentalTest123!',
        role: 'supplier_rental',
        status: 'active',
        profile: {
          companyName: 'Best Cars Rental',
          contactPerson: 'Manager Location'
        }
      },
      {
        email: 'airline@skyline.local',
        password: 'AirlineTest123!',
        role: 'supplier_airline',
        status: 'active',
        profile: {
          companyName: 'Skyline Airways',
          contactPerson: 'Manager Compagnie'
        }
      },
      {
        email: 'client@test.local',
        password: 'ClientTest123!',
        role: 'client',
        status: 'active',
        profile: {
          firstName: 'Client',
          lastName: 'Test'
        }
      }
    ]);

    const [admin, agent, hotelSupplier, rentalSupplier, airlineSupplier, client] = users;

    // Create hotels
    console.log('🏨 Creating hotels...');
    const hotels = await Hotel.create([
      {
        name: 'Grand Hôtel Tunis',
        description: 'Hôtel de luxe au cœur de Tunis avec vue sur le lac.',
        address: {
          street: 'Avenue Habib Bourguiba',
          city: 'Tunis',
          country: 'Tunisia',
          coordinates: { lat: 36.8065, lng: 10.1815 }
        },
        stars: 5,
        amenities: ['WiFi', 'Piscine', 'Spa', 'Restaurant', 'Salle de sport'],
        roomTypes: [
          {
            name: 'Chambre Standard',
            description: 'Chambre confortable avec vue sur la ville',
            maxOccupancy: 2,
            basePrice: 120,
            amenities: ['WiFi', 'Climatisation', 'TV']
          },
          {
            name: 'Suite Executive',
            description: 'Suite spacieuse avec salon séparé',
            maxOccupancy: 4,
            basePrice: 280,
            amenities: ['WiFi', 'Climatisation', 'TV', 'Minibar', 'Balcon']
          }
        ],
        supplierId: hotelSupplier._id
      },
      {
        name: 'Hôtel Sidi Bou Saïd',
        description: 'Hôtel boutique dans le village pittoresque de Sidi Bou Saïd.',
        address: {
          street: 'Rue Hedi Zarrouk',
          city: 'Sidi Bou Saïd',
          country: 'Tunisia',
          coordinates: { lat: 36.8707, lng: 10.3472 }
        },
        stars: 4,
        amenities: ['WiFi', 'Restaurant', 'Terrasse'],
        roomTypes: [
          {
            name: 'Chambre Vue Mer',
            description: 'Chambre avec vue panoramique sur la Méditerranée',
            maxOccupancy: 2,
            basePrice: 180,
            amenities: ['WiFi', 'Climatisation', 'TV', 'Balcon']
          }
        ],
        supplierId: hotelSupplier._id
      }
    ]);

    // Create car rentals
    console.log('🚗 Creating car rentals...');
    const carRentals = await CarRental.create([
      {
        name: 'Best Cars Tunis',
        description: 'Location de voitures de qualité à Tunis.',
        address: {
          street: 'Avenue Mohamed V',
          city: 'Tunis',
          country: 'Tunisia',
          coordinates: { lat: 36.8008, lng: 10.1817 }
        },
        carTypes: [
          {
            category: 'Economy',
            brand: 'Peugeot',
            model: '208',
            year: 2023,
            transmission: 'Manual',
            fuel: 'Petrol',
            seats: 5,
            doors: 5,
            features: ['Climatisation', 'Radio'],
            basePrice: 45
          },
          {
            category: 'Compact',
            brand: 'Renault',
            model: 'Clio',
            year: 2023,
            transmission: 'Automatic',
            fuel: 'Petrol',
            seats: 5,
            doors: 5,
            features: ['Climatisation', 'Radio', 'Bluetooth'],
            basePrice: 65
          },
          {
            category: 'SUV',
            brand: 'Dacia',
            model: 'Duster',
            year: 2023,
            transmission: 'Manual',
            fuel: 'Diesel',
            seats: 5,
            doors: 5,
            features: ['Climatisation', 'Radio', 'GPS'],
            basePrice: 85
          }
        ],
        supplierId: rentalSupplier._id,
        policies: {
          minAge: 21,
          deposit: 500,
          mileage: 'unlimited'
        }
      }
    ]);

    // Create airlines
    console.log('✈️ Creating airlines...');
    const airlines = await Airline.create([
      {
        name: 'Skyline Airways',
        code: 'SK',
        description: 'Compagnie aérienne moderne offrant des vols vers l\'Europe.',
        flights: [
          {
            flightNumber: 'SK123',
            route: { from: 'TUN', to: 'CDG' },
            schedule: {
              departure: '14:30',
              arrival: '17:45',
              duration: '2h 15m'
            },
            aircraft: {
              type: 'Airbus A320',
              capacity: { Y: 150, J: 24 }
            },
            operatingDays: [1, 2, 3, 4, 5, 6, 7] // Daily
          },
          {
            flightNumber: 'SK456',
            route: { from: 'CDG', to: 'TUN' },
            schedule: {
              departure: '09:15',
              arrival: '12:30',
              duration: '2h 15m'
            },
            aircraft: {
              type: 'Airbus A320',
              capacity: { Y: 150, J: 24 }
            },
            operatingDays: [1, 2, 3, 4, 5, 6, 7]
          }
        ],
        supplierId: airlineSupplier._id,
        policies: {
          baggage: {
            cabin: '8kg',
            checked: '20kg'
          },
          cancellation: 'Remboursable selon conditions',
          changePolicy: 'Modification payante'
        }
      }
    ]);

    // Create inventory for next 14 days
    console.log('📦 Creating inventory...');
    const today = new Date();
    const inventoryPromises = [];

    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);

      // Hotel inventory
      for (const hotel of hotels) {
        for (const roomType of hotel.roomTypes) {
          inventoryPromises.push(
            InventoryHotel.create({
              roomTypeId: roomType._id,
              hotelId: hotel._id,
              date,
              available: Math.floor(Math.random() * 15) + 5, // 5-20 rooms
              price: roomType.basePrice + Math.floor(Math.random() * 50) // ±50 TND variation
            })
          );
        }
      }

      // Car inventory
      for (const rental of carRentals) {
        for (const carType of rental.carTypes) {
          inventoryPromises.push(
            InventoryCar.create({
              carTypeId: carType._id,
              rentalId: rental._id,
              date,
              available: Math.floor(Math.random() * 8) + 2, // 2-10 cars
              price: carType.basePrice + Math.floor(Math.random() * 20) // ±20 TND variation
            })
          );
        }
      }

      // Flight inventory
      for (const airline of airlines) {
        for (const flight of airline.flights) {
          // Economy class
          inventoryPromises.push(
            InventoryFlight.create({
              flightId: flight._id,
              airlineId: airline._id,
              date,
              classCode: 'Y',
              available: Math.floor(Math.random() * 100) + 50, // 50-150 seats
              price: 150 + Math.floor(Math.random() * 100) // 150-250 TND
            })
          );

          // Business class
          inventoryPromises.push(
            InventoryFlight.create({
              flightId: flight._id,
              airlineId: airline._id,
              date,
              classCode: 'J',
              available: Math.floor(Math.random() * 15) + 5, // 5-20 seats
              price: 400 + Math.floor(Math.random() * 200) // 400-600 TND
            })
          );
        }
      }
    }

    await Promise.all(inventoryPromises);

    // Create packages
    console.log('📦 Creating packages...');
    await Package.create([
      {
        name: 'Weekend Paris',
        description: 'Vol + Hôtel 3 nuits dans la ville lumière',
        destination: 'Paris',
        products: [
          {
            type: 'flight',
            productId: airlines[0]._id,
            itemId: airlines[0].flights[0]._id,
            classCode: 'Y'
          },
          {
            type: 'hotel',
            productId: hotels[0]._id,
            itemId: hotels[0].roomTypes[0]._id,
            nights: 3
          }
        ],
        pricing: {
          basePrice: 650,
          discount: 15,
          finalPrice: 552.5
        },
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
        maxCapacity: 50
      },
      {
        name: 'Découverte Tunisie',
        description: 'Vol + Location voiture + Hôtel pour explorer la Tunisie',
        destination: 'Tunisie',
        products: [
          {
            type: 'flight',
            productId: airlines[0]._id,
            itemId: airlines[0].flights[1]._id,
            classCode: 'Y'
          },
          {
            type: 'car',
            productId: carRentals[0]._id,
            itemId: carRentals[0].carTypes[1]._id,
            days: 5
          },
          {
            type: 'hotel',
            productId: hotels[1]._id,
            itemId: hotels[1].roomTypes[0]._id,
            nights: 4
          }
        ],
        pricing: {
          basePrice: 1050,
          discount: 20,
          finalPrice: 840
        },
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000), // 120 days
        maxCapacity: 30
      }
    ]);

    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Test accounts created:');
    console.log('Admin: admin@travelagency.local / AdminTest123!');
    console.log('Agent: agent@travelagency.local / AgentTest123!');
    console.log('Hotel Supplier: hotel@grandhotel.local / HotelTest123!');
    console.log('Rental Supplier: rental@bestcars.local / RentalTest123!');
    console.log('Airline Supplier: airline@skyline.local / AirlineTest123!');
    console.log('Client: client@test.local / ClientTest123!');
    console.log(`\n🏨 Created ${hotels.length} hotels with room types`);
    console.log(`🚗 Created ${carRentals.length} car rentals with vehicles`);
    console.log(`✈️ Created ${airlines.length} airlines with flights`);
    console.log(`📦 Created inventory for next 14 days`);
    console.log(`🎁 Created 2 packages`);

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
};

seedDatabase();

// apps/api/src/seeds/reset.js
import mongoose from 'mongoose';
import connectDB from '../config/database.js';
import User from '../models/User.js';
import Hotel from '../models/Hotel.js';
import CarRental from '../models/CarRental.js';
import Airline from '../models/Airline.js';
import Package from '../models/Package.js';
import InventoryHotel from '../models/InventoryHotel.js';
import InventoryCar from '../models/InventoryCar.js';
import InventoryFlight from '../models/InventoryFlight.js';
import Reservation from '../models/Reservation.js';
import ReservationHold from '../models/ReservationHold.js';
import Payment from '../models/Payment.js';
import Favorite from '../models/Favorite.js';
import Complaint from '../models/Complaint.js';
import AuditLog from '../models/AuditLog.js';
import RevokedToken from '../models/RevokedToken.js';

const resetDatabase = async () => {
  try {
    console.log('🧹 Resetting database...');
    
    await connectDB();
    
    // Clear all collections
    await Promise.all([
      User.deleteMany({}),
      Hotel.deleteMany({}),
      CarRental.deleteMany({}),
      Airline.deleteMany({}),
      Package.deleteMany({}),
      InventoryHotel.deleteMany({}),
      InventoryCar.deleteMany({}),
      InventoryFlight.deleteMany({}),
      Reservation.deleteMany({}),
      ReservationHold.deleteMany({}),
      Payment.deleteMany({}),
      Favorite.deleteMany({}),
      Complaint.deleteMany({}),
      AuditLog.deleteMany({}),
      RevokedToken.deleteMany({})
    ]);

    console.log('✅ Database reset complete!');
    console.log('💡 Run "npm run seed" to populate with fresh data');

  } catch (error) {
    console.error('❌ Reset failed:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
};

resetDatabase();