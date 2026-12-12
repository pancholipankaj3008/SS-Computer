import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import asyncHandler from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Please log in to continue' });
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(id);
    if (!admin) return res.status(401).json({ message: 'Account no longer exists' });
    req.admin = admin;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please log in again' });
  }
});
