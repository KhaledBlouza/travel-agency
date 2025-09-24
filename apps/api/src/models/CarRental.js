// apps/api/src/models/CarRental.js  
import mongoose from 'mongoose';

const carTypeSchema = new mongoose.Schema({
  category: { 
    type: String, 
    required: true,
    enum: ['Economy', 'Compact', 'Mid-size', 'Full-size', 'SUV', 'Luxury', 'Van']
  },
  brand: { type: String, required: true },
  model: { type: String, required: true },
  year: Number,
  transmission: { type: String, enum: ['Manual', 'Automatic'] },
  fuel: { type: String, enum: ['Petrol', 'Diesel', 'Hybrid', 'Electric'] },
  seats: { type: Number, min: 2, max: 9 },
  doors: Number,
  features: [String], // ['GPS', 'AC', 'Bluetooth', 'USB']
  photos: [String],
  basePrice: { type: Number, required: true } // TND per day
});

const carRentalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  address: {
    street: String,
    city: { type: String, required: true },
    country: { type: String, default: 'Tunisia' },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  carTypes: [carTypeSchema],
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  policies: {
    minAge: { type: Number, default: 21 },
    maxAge: { type: Number, default: 75 },
    deposit: Number,
    mileage: String, // 'unlimited' or '200km/day'
    insurance: String,
    cancellation: String
  },
  deletedAt: Date
}, {
  timestamps: true
});

carRentalSchema.pre(/^find/, function() {
  this.where({ deletedAt: null });
});

export default mongoose.model('CarRental', carRentalSchema);