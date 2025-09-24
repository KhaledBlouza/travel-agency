// apps/api/src/models/InventoryCar.js
import mongoose from 'mongoose';

const inventoryCarSchema = new mongoose.Schema({
  carTypeId: { type: mongoose.Schema.Types.ObjectId, required: true },
  rentalId: { type: mongoose.Schema.Types.ObjectId, ref: 'CarRental', required: true },
  date: { type: Date, required: true },
  available: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'TND' }
}, {
  timestamps: true
});

inventoryCarSchema.index({ carTypeId: 1, date: 1 }, { unique: true });

export default mongoose.model('InventoryCar', inventoryCarSchema);