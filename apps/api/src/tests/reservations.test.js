// apps/api/src/tests/reservations.test.js
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Hotel from '../models/Hotel.js';
import InventoryHotel from '../models/InventoryHotel.js';
import ReservationHold from '../models/ReservationHold.js';
import Reservation from '../models/Reservation.js';
import connectDB from '../config/database.js';
import AuthService from '../services/AuthService.js';

describe('Reservations E2E', () => {
  let client, hotel, roomType, accessToken;

  beforeAll(async () => {
    await connectDB();
  });

  beforeEach(async () => {
    // Clean up
    await Promise.all([
      User.deleteMany({}),
      Hotel.deleteMany({}),
      InventoryHotel.deleteMany({}),
      ReservationHold.deleteMany({}),
      Reservation.deleteMany({})
    ]);

    // Create test client
    client = await User.create({
      email: 'client@test.com',
      password: 'ClientTest123!',
      status: 'active'
    });

    // Create test hotel
    const supplier = await User.create({
      email: 'hotel@test.com',
      password: 'HotelTest123!',
      role: 'supplier_hotel',
      status: 'active'
    });

    hotel = await Hotel.create({
      name: 'Test Hotel',
      address: { city: 'Tunis' },
      stars: 4,
      roomTypes: [{
        name: 'Standard Room',
        maxOccupancy: 2,
        basePrice: 100
      }],
      supplierId: supplier._id
    });

    roomType = hotel.roomTypes[0];

    // Create inventory
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);

    await InventoryHotel.create([
      {
        roomTypeId: roomType._id,
        hotelId: hotel._id,
        date: tomorrow,
        available: 10,
        price: 120
      },
      {
        roomTypeId: roomType._id,
        hotelId: hotel._id,
        date: dayAfter,
        available: 10,
        price: 120
      }
    ]);

    // Get access token
    const tokenData = AuthService.generateAccessToken(client);
    accessToken = tokenData.token;
  });

  it('should complete full reservation flow', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 3);

    // 1. Create hold
    const holdResponse = await request(app)
      .post('/reservations/hold')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        productType: 'hotel',
        productId: hotel._id.toString(),
        itemId: roomType._id.toString(),
        dates: {
          start: tomorrow.toISOString().split('T')[0],
          end: dayAfter.toISOString().split('T')[0]
        },
        details: { guests: 2 }
      })
      .expect(200);

    expect(holdResponse.body.holdKey).toBeDefined();
    expect(holdResponse.body.pricing.total).toBeGreaterThan(0);

    // 2. Create reservation
    const reservationResponse = await request(app)
      .post('/reservations')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        holdKey: holdResponse.body.holdKey,
        travelers: [{
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@test.com'
        }],
        contactPhone: '+21612345678'
      })
      .expect(201);

    expect(reservationResponse.body.reservation.reservationNumber).toBeDefined();
    expect(reservationResponse.body.reservation.status).toBe('pending_payment');

    // 3. Process payment
    const paymentResponse = await request(app)
      .post('/payments')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Idempotency-Key', 'test-payment-key-123')
      .send({
        reservationId: reservationResponse.body.reservation.id,
        amount: holdResponse.body.pricing.total,
        currency: 'TND'
      })
      .expect(200);

    expect(paymentResponse.body.payment.status).toBe('processing');

    // 4. Check reservation in user's list
    const reservationsResponse = await request(app)
      .get('/reservations')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(reservationsResponse.body.reservations).toHaveLength(1);
    expect(reservationsResponse.body.reservations[0].reservationNumber)
      .toBe(reservationResponse.body.reservation.reservationNumber);
  });

  it('should reject expired hold', async () => {
    // Create expired hold
    const expiredHold = await ReservationHold.create({
      holdKey: 'expired-hold-123',
      clientId: client._id,
      productType: 'hotel',
      productId: hotel._id,
      itemId: roomType._id,
      dates: {
        start: new Date(),
        end: new Date()
      },
      pricing: { total: 100, basePrice: 100, taxes: 0, currency: 'TND' },
      expiresAt: new Date(Date.now() - 1000) // Expired 1 second ago
    });

    await request(app)
      .post('/reservations')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        holdKey: 'expired-hold-123',
        travelers: [{ firstName: 'John', lastName: 'Doe' }]
      })
      .expect(400);
  });

  it('should prevent duplicate payment with same idempotency key', async () => {
    // Create a reservation first
    const hold = await ReservationHold.create({
      holdKey: 'test-hold-123',
      clientId: client._id,
      productType: 'hotel',
      productId: hotel._id,
      itemId: roomType._id,
      dates: { start: new Date(), end: new Date() },
      pricing: { total: 100, basePrice: 100, taxes: 0, currency: 'TND' },
      expiresAt: new Date(Date.now() + 30 * 60 * 1000)
    });

    const reservation = await Reservation.create({
      clientId: client._id,
      productType: 'hotel',
      productId: hotel._id,
      itemId: roomType._id,
      dates: { start: new Date(), end: new Date() },
      travelers: [{ firstName: 'John', lastName: 'Doe' }],
      pricing: { total: 100, basePrice: 100, taxes: 0, currency: 'TND' }
    });

    const idempotencyKey = 'duplicate-payment-test';

    // First payment
    const firstPayment = await request(app)
      .post('/payments')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Idempotency-Key', idempotencyKey)
      .send({
        reservationId: reservation._id.toString(),
        amount: 100,
        currency: 'TND'
      })
      .expect(200);

    // Second payment with same key
    const secondPayment = await request(app)
      .post('/payments')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Idempotency-Key', idempotencyKey)
      .send({
        reservationId: reservation._id.toString(),
        amount: 100,
        currency: 'TND'
      })
      .expect(200);

    expect(secondPayment.body.message).toContain('already processed');
  });
});
