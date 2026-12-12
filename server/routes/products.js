import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { body } from 'express-validator';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import asyncHandler from '../utils/asyncHandler.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { uploadImages, uploadsDir } from '../middleware/upload.js';
import { uniqueSlug } from '../utils/slugify.js';

export const publicRouter = Router();
export const adminRouter = Router();
adminRouter.use(protect);

const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bool = (v, d = false) => (v === undefined ? d : v === true || v === 'true' || v === 'on');
const isId = (v) => mongoose.isValidObjectId(v);

const removeFiles = (urls = []) =>
  urls.forEach((u) => {
    const file = path.join(uploadsDir, path.basename(u));
    fs.promises.unlink(file).catch(() => {});
  });

const list = (admin) =>
  asyncHandler(async (req, res) => {
    const { category, brand, search, featured } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 60);
    const filter = admin ? {} : { active: true };

    if (category) {
      const cat = isId(category) ? await Category.findById(category) : await Category.findOne({ slug: category });
      filter.category = cat ? cat._id : null;
    }
    if (brand) filter.brand = new RegExp(`^${escapeRx(brand)}$`, 'i');
    if (featured === 'true') filter.featured = true;
    if (search) {
      const rx = new RegExp(escapeRx(search), 'i');
      filter.$or = [{ name: rx }, { brand: rx }, { description: rx }];
    }

    const [items, total] = await Promise.all([
      Product.find(filter).populate('category', 'name slug').sort('-createdAt').skip((page - 1) * limit).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
  });

const one = (admin) =>
  asyncHandler(async (req, res) => {
    const key = req.params.key;
    const q = isId(key) ? { _id: key } : { slug: key };
    if (!admin) q.active = true;
    const product = await Product.findOne(q).populate('category', 'name slug');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  });

publicRouter.get('/', list(false));
publicRouter.get(
  '/brands',
  asyncHandler(async (req, res) => {
    const brands = await Product.distinct('brand', { active: true, brand: { $ne: '' } });
    res.json(brands.sort((a, b) => a.localeCompare(b)));
  })
);
publicRouter.get('/:key', one(false));

adminRouter.get('/', list(true));
adminRouter.get('/:key', one(true));

const rules = [
  body('name').trim().notEmpty().withMessage('Product name is required').isLength({ max: 120 }).withMessage('Name is too long'),
  body('category').custom(isId).withMessage('Choose a category'),
  body('price').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('description').optional().isLength({ max: 3000 }).withMessage('Description is too long'),
];

// Validation failures must clean up files multer already wrote
const withCleanup = (handler) => (req, res, next) =>
  handler(req, res, next).catch((e) => {
    removeFiles((req.files || []).map((f) => f.filename));
    next(e);
  });

const parseFeatures = (v) =>
  (Array.isArray(v) ? v : String(v || '').split('\n')).map((s) => s.trim()).filter(Boolean).slice(0, 20);

function validateAndCleanup(req, res, next) {
  validate(req, res, next);
  if (res.headersSent) removeFiles((req.files || []).map((f) => f.filename));
}

adminRouter.post(
  '/',
  uploadImages,
  rules,
  validateAndCleanup,
  withCleanup(async (req, res) => {
    if (!(await Category.exists({ _id: req.body.category }))) return res.status(400).json({ message: 'Category not found' });
    const slug = await uniqueSlug(Product, req.body.name);
    const product = await Product.create({
      name: req.body.name,
      slug,
      category: req.body.category,
      brand: req.body.brand,
      description: req.body.description,
      features: parseFeatures(req.body.features),
      price: req.body.price ? Number(req.body.price) : null,
      featured: bool(req.body.featured),
      active: bool(req.body.active, true),
      images: (req.files || []).map((f) => `/uploads/${f.filename}`),
    });
    res.status(201).json(await product.populate('category', 'name slug'));
  })
);

adminRouter.put(
  '/:id',
  uploadImages,
  rules,
  validateAndCleanup,
  withCleanup(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (!(await Category.exists({ _id: req.body.category }))) return res.status(400).json({ message: 'Category not found' });

    // existingImages = the old images the admin chose to keep
    let keep = [];
    try {
      keep = JSON.parse(req.body.existingImages || '[]');
    } catch {
      keep = product.images;
    }
    keep = keep.filter((u) => product.images.includes(u));
    const removed = product.images.filter((u) => !keep.includes(u));
    const added = (req.files || []).map((f) => `/uploads/${f.filename}`);
    if (keep.length + added.length > 8) {
      removeFiles(added);
      return res.status(400).json({ message: 'A product can have at most 8 images' });
    }

    product.set({
      name: req.body.name,
      category: req.body.category,
      brand: req.body.brand ?? '',
      description: req.body.description ?? '',
      features: parseFeatures(req.body.features),
      price: req.body.price ? Number(req.body.price) : null,
      featured: bool(req.body.featured),
      active: bool(req.body.active, true),
      images: [...keep, ...added],
    });
    if (product.isModified('name')) product.slug = await uniqueSlug(Product, product.name, product._id);
    await product.save();
    removeFiles(removed);
    res.json(await product.populate('category', 'name slug'));
  })
);

adminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    removeFiles(product.images);
    res.json({ message: 'Product deleted' });
  })
);
