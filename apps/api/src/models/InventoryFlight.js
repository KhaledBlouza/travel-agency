// apps/api/src/models/InventoryFlight.js
import mongoose from 'mongoose';

const inventoryFlightSchema = new mongoose.Schema({
  flightId: { type: mongoose.Schema.Types.ObjectId, required: true },
  airlineId: { type: mongoose.Schema.Types.ObjectId, ref: 'Airline', required: true },
  date: { type: Date, required: true },
  classCode: { type: String, enum: ['Y', 'J'], required: true },
  available: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'TND' }
}, {
  timestamps: true
});

inventoryFlightSchema.index({ flightId: 1, date: 1, classCode: 1 }, { unique: true });

export default mongoose.model('InventoryFlight', inventoryFlightSchema);