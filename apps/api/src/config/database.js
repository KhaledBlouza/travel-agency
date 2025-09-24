// apps/api/src/config/database.js
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`📊 MongoDB Connected: ${conn.connection.host}`);
    
    // Create TTL indexes
    await createTTLIndexes();
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const createTTLIndexes = async () => {
  try {
    const db = mongoose.connection.db;
    
    // ReservationHold TTL (10 minutes)
    await db.collection('reservationholds').createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 }
    );
    
    // RevokedToken TTL
    await db.collection('revokedtokens').createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 }
    );
    
    console.log('✅ TTL indexes created');
  } catch (error) {
    console.error('TTL index creation error:', error);
  }
};

export default connectDB;
