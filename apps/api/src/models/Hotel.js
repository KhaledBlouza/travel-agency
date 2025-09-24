// apps/api/src/models/Hotel.js
import mongoose from 'mongoose';

const roomTypeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  maxOccupancy: { type: Number, required: true, min: 1 },
  amenities: [String],
  basePrice: { type: Number, required: true, min: 0 },
  size: String, // "25 m²"
  photos: [String]
});

const hotelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  address: {
    street: String,
    city: { type: String, required: true },
    country: { type: String, default: 'Tunisia' },
    postalCode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  stars: { type: Number, min: 1, max: 5 },
  amenities: [String],
  photos: [String],
  roomTypes: [roomTypeSchema],
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  policies: {
    checkIn: String, // "14:00"
    checkOut: String, // "12:00"
    cancellation: String,
    children: String,
    pets: String
  },
  deletedAt: Date
}, {
  timestamps: true
});

hotelSchema.pre(/^find/, function() {
  this.where({ deletedAt: null });
});

export default mongoose.model('Hotel', hotelSchema);
