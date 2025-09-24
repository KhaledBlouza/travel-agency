// apps/api/src/server.js
import app from './app.js';
import connectDB from './config/database.js';

const PORT = process.env.PORT || 3000;

// Connect to database
await connectDB();

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Travel Agency API running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
