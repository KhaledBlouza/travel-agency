// apps/api/src/models/Airline.js
import mongoose from 'mongoose';

const flightSchema = new mongoose.Schema({
  flightNumber: { type: String, required: true },
  route: {
    from: { type: String, required: true }, // Airport code (TUN, CDG, etc.)
    to: { type: String, required: true }
  },
  schedule: {
    departure: { type: String, required: true }, // "14:30"
    arrival: { type: String, required: true },   // "18:45"
    duration: String, // "4h 15m"
  },
  aircraft: {
    type: { type: String }, // CORRECTION: spécifier explicitement que 'type' est une propriété String
    capacity: {
      Y: Number, // Economy class seats
      J: Number  // Business class seats
    }
  },
  operatingDays: [Number], // [1,2,3,4,5] = Mon-Fri (0=Sunday)
  status: { type: String, enum: ['active', 'inactive'], default: 'active' }
});

const airlineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true }, // "TU", "BJ"
  description: String,
  logo: String,
  flights: [flightSchema],
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  policies: {
    baggage: {
      cabin: String,  // "8kg"
      checked: String // "20kg"
    },
    cancellation: String,
    changePolicy: String
  },
  deletedAt: Date
}, {
  timestamps: true
});

airlineSchema.pre(/^find/, function() {
  this.where({ deletedAt: null });
});

export default mongoose.model('Airline', airlineSchema);