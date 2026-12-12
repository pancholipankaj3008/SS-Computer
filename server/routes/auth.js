import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import Admin from '../models/Admin.js';
import asyncHandler from '../utils/asyncHandler.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, message: { message: 'Too many login attempts. Try again in 15 minutes' } });

router.post(
  '/login',
  loginLimiter,
  [body('email').isEmail().withMessage('Enter a valid email'), body('password').notEmpty().withMessage('Enter your password')],
  validate,
  asyncHandler(async (req, res) => {
    const admin = await Admin.findOne({ email: req.body.email.toLowerCase() }).select('+password');
    if (!admin || !(await admin.matchPassword(req.body.password))) {
      return res.status(401).json({ message: 'Incorrect email or password' });
    }
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '7d' });
    res.json({ token, admin: { id: admin._id, email: admin.email } });
  })
);

router.get('/me', protect, (req, res) => res.json({ id: req.admin._id, email: req.admin.email }));

router.put(
  '/password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Enter your current password'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const admin = await Admin.findById(req.admin._id).select('+password');
    if (!(await admin.matchPassword(req.body.currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    admin.password = req.body.newPassword;
    await admin.save();
    res.json({ message: 'Password updated' });
  })
);

export default router;
