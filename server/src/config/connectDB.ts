import mongoose from 'mongoose';
import { ENV } from './env.js';

export const connectDB = async () => {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
  });

  await mongoose.connect(ENV.MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log(`MongoDB connected: ${mongoose.connection.name}`);
};

export const disconnectDB = async () => {
  await mongoose.connection.close();
};

export const isDBConnected = () => mongoose.connection.readyState === 1;
