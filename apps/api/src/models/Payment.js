// apps/api/src/models/Payment.js
import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  reservationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', required: true },
  idempotencyKey: { type: String, required: true, unique: true },
  amount: { type: Number, required: true, min: 0.01 },
  currency: { type: String, default: 'TND' },
  method: { type: String, enum: ['credit_card', 'bank_transfer', 'cash'], default: 'credit_card' },
  status: {
    type: String,
    enum: ['pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  transactionId: String,
  processedAt: Date,
  refundedAt: Date,
  refundAmount: Number,
  metadata: {
    cardLast4: String,
    cardBrand: String,
    failureReason: String
  }
}, {
  timestamps: true
});

export default mongoose.model('Payment', paymentSchema);