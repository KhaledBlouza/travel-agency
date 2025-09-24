// apps/api/src/models/Reservation.js
import mongoose from 'mongoose';

const travelerSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: String,
  phone: String,
  dateOfBirth: Date,
  passportNumber: String,
  nationality: String
});

const reservationSchema = new mongoose.Schema({
  reservationNumber: { type: String, unique: true, required: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  productType: { type: String, enum: ['hotel', 'car', 'flight', 'package'], required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  itemId: mongoose.Schema.Types.ObjectId,
  dates: {
    start: { type: Date, required: true },
    end: { type: Date, required: true }
  },
  travelers: [travelerSchema],
  pricing: {
    basePrice: { type: Number, required: true },
    taxes: { type: Number, default: 0 },
    fees: { type: Number, default: 0 },
    total: { type: Number, required: true },
    currency: { type: String, default: 'TND' }
  },
  status: {
    type: String,
    enum: ['pending_payment', 'confirmed', 'cancelled', 'completed', 'no_show'],
    default: 'pending_payment'
  },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  specialRequests: String,
  contactPhone: String,
  policySnapshot: {
    cancellation: String,
    modification: String,
    terms: String
  },
  deletedAt: Date
}, {
  timestamps: true
});

// Generate reservation number
reservationSchema.pre('save', async function(next) {
  if (!this.reservationNumber) {
    const count = await mongoose.model('Reservation').countDocuments();
    this.reservationNumber = `TRV${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

reservationSchema.pre(/^find/, function() {
  this.where({ deletedAt: null });
});

export default mongoose.model('Reservation', reservationSchema);