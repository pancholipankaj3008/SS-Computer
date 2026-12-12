import { Router } from 'express';
import mongoose from 'mongoose';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import Inquiry from '../models/Inquiry.js';
import Product from '../models/Product.js';
import Setting from '../models/Setting.js';
import asyncHandler from '../utils/asyncHandler.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { sendInquiryMail } from '../utils/mailer.js';

export const publicRouter = Router();
export const adminRouter = Router();
adminRouter.use(protect);

const limiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20, message: { message: 'Too many inquiries from this device. Please call us instead' } });

publicRouter.post(
  '/',
  limiter,
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Enter your name'),
    body('phone').trim().matches(/^[+]?[\d\s-]{8,15}$/).withMessage('Enter a valid phone number'),
    body('email').optional({ values: 'falsy' }).isEmail().withMessage('Enter a valid email address'),
    body('message').optional().isLength({ max: 1500 }).withMessage('Message is too long (max 1500 characters)'),
    body('product').optional({ values: 'falsy' }).custom((v) => mongoose.isValidObjectId(v)).withMessage('Invalid product'),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { name, phone, email, message, product } = req.body;
    let productName = '';
    if (product) {
      const p = await Product.findById(product).select('name');
      productName = p?.name || '';
    }
    const inquiry = await Inquiry.create({ name, phone, email, message, product: productName ? product : null, productName });
    res.status(201).json({ message: 'Inquiry received', id: inquiry._id });

    // Email is sent after responding so a mail problem never blocks the customer
    Setting.get()
      .then((s) => sendInquiryMail(inquiry, s))
      .catch((e) => console.error('Inquiry email failed:', e.message));
  })
);

adminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status, search } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = 15;
    const filter = {};
    if (['new', 'contacted', 'closed'].includes(status)) filter.status = status;
    if (search) {
      const rx = new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { phone: rx }, { email: rx }, { productName: rx }];
    }
    const [items, total, counts] = await Promise.all([
      Inquiry.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit).lean(),
      Inquiry.countDocuments(filter),
      Inquiry.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
    ]);
    res.json({ items, total, page, pages: Math.max(Math.ceil(total / limit), 1), counts: Object.fromEntries(counts.map((c) => [c._id, c.n])) });
  })
);

adminRouter.patch(
  '/:id',
  [body('status').isIn(['new', 'contacted', 'closed']).withMessage('Invalid status')],
  validate,
  asyncHandler(async (req, res) => {
    const inq = await Inquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!inq) return res.status(404).json({ message: 'Inquiry not found' });
    res.json(inq);
  })
);

adminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await Inquiry.findByIdAndDelete(req.params.id);
    res.json({ message: 'Inquiry deleted' });
  })
);
