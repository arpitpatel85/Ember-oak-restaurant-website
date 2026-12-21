import mongoose from 'mongoose';

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    console.warn('MONGODB_URI not set — running in demo-memory mode. Configure MongoDB for persistent data.');
    return false;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('MongoDB connected successfully');
    return true;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    console.warn('Falling back to demo-memory mode so the API server stays online.');
    return false;
  }
}

export const isDbConnected = () => mongoose.connection.readyState === 1;
