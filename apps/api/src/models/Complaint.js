// apps/api/src/models/Complaint.js
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  content: { type: String, required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorType: { type: String, enum: ['client', 'agent', 'admin'], required: true },
  attachments: [{
    filename: String,
    url: String,
    size: Number
  }],
  timestamp: { type: Date, default: Date.now }
});

const complaintSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reservationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation' },
  category: {
    type: String,
    enum: ['service_quality', 'billing', 'cancellation', 'booking_issue', 'product_issue', 'other'],
    required: true
  },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'waiting_client', 'resolved', 'closed'],
    default: 'open'
  },
  assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  messages: [messageSchema],
  resolution: {
    resolution: String,
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: Date,
    compensation: {
      type: String,
      amount: Number
    }
  }
}, {
  timestamps: true
});

complaintSchema.index({ clientId: 1, status: 1 });
complaintSchema.index({ assignedAgent: 1, status: 1 });

export default mongoose.model('Complaint', complaintSchema);