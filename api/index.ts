import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import taskRoutes from '../server/routes/taskRoutes.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use('/api/tasks', taskRoutes);

// Reuse the connection across warm invocations
let connected = false;

export default async function handler(req: any, res: any) {
  if (!connected) {
    await mongoose.connect(process.env.MONGODB_URI as string);
    connected = true;
  }
  return app(req, res);
}
