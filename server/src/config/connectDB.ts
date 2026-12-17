import mongoose from 'mongoose';
import { ENV } from './env.js';

// Конект до MongoDB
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

// Закриття підключення
export const disconnectDB = async () => {
  await mongoose.connection.close();
};

// Стан для healthcheck (1 = connected)
export const isDBConnected = () => mongoose.connection.readyState === 1;
