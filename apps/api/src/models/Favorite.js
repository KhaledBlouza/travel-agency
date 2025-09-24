// apps/api/src/models/Favorite.js
import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productType: { type: String, enum: ['hotel', 'car', 'flight', 'package'], required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  itemId: mongoose.Schema.Types.ObjectId,
  notes: String
}, {
  timestamps: true
});

favoriteSchema.index({ clientId: 1, productType: 1, productId: 1, itemId: 1 }, { unique: true });

export default mongoose.model('Favorite', favoriteSchema);