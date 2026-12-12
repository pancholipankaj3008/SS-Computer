import { Router } from 'express';
import { body } from 'express-validator';
import Setting from '../models/Setting.js';
import asyncHandler from '../utils/asyncHandler.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const FIELDS = ['businessName', 'tagline', 'phone', 'whatsapp', 'email', 'address', 'gstin', 'hours', 'mapEmbed'];

router.get('/', asyncHandler(async (req, res) => res.json(await Setting.get())));

router.put(
  '/',
  protect,
  [
    body('phone').trim().matches(/^[+]?[\d\s-]{8,15}$/).withMessage('Enter a valid phone number'),
    body('whatsapp').trim().matches(/^\d{10,15}$/).withMessage('WhatsApp number: digits only with country code, e.g. 917990739620'),
    body('email').trim().isEmail().withMessage('Enter a valid email'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('mapEmbed').optional({ values: 'falsy' }).trim().matches(/^https:\/\/(www\.)?google\.[a-z.]+\/maps/i).withMessage('Map link must be a Google Maps embed URL'),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const settings = await Setting.get();
    FIELDS.forEach((f) => {
      if (req.body[f] !== undefined) settings[f] = req.body[f];
    });
    res.json(await settings.save());
  })
);

export default router;
