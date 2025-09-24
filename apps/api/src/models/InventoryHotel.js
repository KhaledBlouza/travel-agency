// apps/api/src/models/InventoryHotel.js
import mongoose from 'mongoose';

const inventoryHotelSchema = new mongoose.Schema({
  roomTypeId: { type: mongoose.Schema.Types.ObjectId, required: true },
  hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
  date: { type: Date, required: true },
  available: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'TND' },
  restrictions: {
    minStay: Number,
    maxStay: Number,
    closedToArrival: { type: Boolean, default: false },
    closedToDeparture: { type: Boolean, default: false }
  }
}, {
  timestamps: true
});

// Index unique pour éviter les doublons
inventoryHotelSchema.index({ roomTypeId: 1, date: 1 }, { unique: true });

export default mongoose.model('InventoryHotel', inventoryHotelSchema);
