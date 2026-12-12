import { Router } from 'express';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Inquiry from '../models/Inquiry.js';
import asyncHandler from '../utils/asyncHandler.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - 6);

    const [products, activeProducts, categories, inquiries, newInquiries, recent, daily, top] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ active: true }),
      Category.countDocuments(),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: 'new' }),
      Inquiry.find().sort('-createdAt').limit(6).lean(),
      Inquiry.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, n: { $sum: 1 } } },
      ]),
      Inquiry.aggregate([
        { $match: { productName: { $ne: '' } } },
        { $group: { _id: '$productName', n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const byDay = Object.fromEntries(daily.map((d) => [d._id, d.n]));
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(since);
      d.setDate(since.getDate() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return { date: key, count: byDay[key] || 0 };
    });

    res.json({ products, activeProducts, categories, inquiries, newInquiries, recent, last7, topProducts: top.map((t) => ({ name: t._id, count: t.n })) });
  })
);

export default router;
