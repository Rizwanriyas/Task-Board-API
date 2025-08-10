import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/collab_board';

export const connectDB = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('MongoDB connected');
};
