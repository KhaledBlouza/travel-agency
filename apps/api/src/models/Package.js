// apps/api/src/models/Package.js
import mongoose from 'mongoose';

const packageProductSchema = new mongoose.Schema({
  type: { type: String, enum: ['hotel', 'car', 'flight'], required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  itemId: mongoose.Schema.Types.ObjectId,
  nights: Number,
  days: Number,
  classCode: String
});

const packageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  destination: String,
  products: [packageProductSchema],
  pricing: {
    basePrice: { type: Number, required: true },
    discount: { type: Number, min: 0, max: 100 },
    finalPrice: { type: Number, required: true },
    currency: { type: String, default: 'TND' }
  },
  validFrom: { type: Date, required: true },
  validUntil: { type: Date, required: true },
  maxCapacity: Number,
  soldCount: { type: Number, default: 0 },
  photos: [String],
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  deletedAt: Date
}, {
  timestamps: true
});

packageSchema.pre(/^find/, function() {
  this.where({ deletedAt: null });
});

export default mongoose.model('Package', packageSchema);