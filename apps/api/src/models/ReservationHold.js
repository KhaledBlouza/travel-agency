// apps/api/src/models/ReservationHold.js
import mongoose from 'mongoose';

const reservationHoldSchema = new mongoose.Schema({
  holdKey: { type: String, required: true, unique: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productType: { type: String, enum: ['hotel', 'car', 'flight', 'package'], required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  itemId: mongoose.Schema.Types.ObjectId, // roomTypeId, carTypeId, flightId
  dates: {
    start: { type: Date, required: true },
    end: { type: Date, required: true }
  },
  details: {
    guests: Number,
    classCode: String,
    passengers: Number
  },
  pricing: {
    basePrice: { type: Number, required: true },
    taxes: { type: Number, default: 0 },
    fees: { type: Number, default: 0 },
    total: { type: Number, required: true },
    currency: { type: String, default: 'TND' }
  },
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } }
}, {
  timestamps: true
});

export default mongoose.model('ReservationHold', reservationHoldSchema);