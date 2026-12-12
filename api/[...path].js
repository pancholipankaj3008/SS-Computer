import mongoose from 'mongoose';
import app from '../server/server.js';
import connectDB from '../server/config/db.js';

let connectionPromise;

export default async function handler(req, res) {
  try {
    if (mongoose.connection.readyState === 0) connectionPromise = undefined;
    if (mongoose.connection.readyState !== 1) {
      connectionPromise ??= connectDB().catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
      await connectionPromise;
    }

    return app(req, res);
  } catch (error) {
    console.error('API initialization failed:', error.message);
    return res.status(500).json({ message: 'API database connection failed' });
  }
}
