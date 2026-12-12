import { Router } from 'express';
import { body } from 'express-validator';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { uniqueSlug } from '../utils/slugify.js';

const router = Router();
const rules = [body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 60 }).withMessage('Name is too long')];

// Public: categories with the number of active products in each
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const [cats, counts] = await Promise.all([
      Category.find().sort('name').lean(),
      Product.aggregate([{ $match: { active: true } }, { $group: { _id: '$category', n: { $sum: 1 } } }]),
    ]);
    const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    res.json(cats.map((c) => ({ ...c, productCount: map[String(c._id)] || 0 })));
  })
);

router.post(
  '/',
  protect,
  rules,
  validate,
  asyncHandler(async (req, res) => {
    const slug = await uniqueSlug(Category, req.body.name);
    res.status(201).json(await Category.create({ name: req.body.name, description: req.body.description, slug }));
  })
);

router.put(
  '/:id',
  protect,
  rules,
  validate,
  asyncHandler(async (req, res) => {
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Category not found' });
    cat.name = req.body.name;
    cat.description = req.body.description ?? cat.description;
    cat.slug = await uniqueSlug(Category, cat.name, cat._id);
    res.json(await cat.save());
  })
);

router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const inUse = await Product.countDocuments({ category: req.params.id });
    if (inUse) return res.status(400).json({ message: `This category has ${inUse} product(s). Move or delete them first` });
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category deleted' });
  })
);

export default router;
