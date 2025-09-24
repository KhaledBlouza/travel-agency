// apps/api/src/models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  role: {
    type: String,
    enum: ['client', 'agent', 'admin', 'supplier_hotel', 'supplier_rental', 'supplier_airline'],
    default: 'client'
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'suspended', 'banned'],
    default: function() {
      return this.role.startsWith('supplier') ? 'pending' : 'active';
    }
  },
  profile: {
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    phone: { type: String, trim: true },
    companyName: { type: String, trim: true }, // For suppliers
    contactPerson: { type: String, trim: true }, // For suppliers
    preferences: {
      currency: { type: String, default: 'TND' },
      language: { type: String, default: 'fr' },
      notifications: { type: Boolean, default: true }
    }
  },
  documents: [{
    type: { type: String }, // 'business_license', 'insurance', 'identity'
    filename: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  lastLoginAt: Date,
  deletedAt: Date
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.password;
      delete ret.__v;
      return ret;
    }
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.password);
};

// Soft delete query middleware
userSchema.pre(/^find/, function() {
  this.where({ deletedAt: null });
});

export default mongoose.model('User', userSchema);