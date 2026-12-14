import { Router } from 'express';
import { z } from 'zod';
import { create, list, getOne, myListings, adjustStock } from '../controllers/listingController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadDoc } from '../middleware/uploadMiddleware.js';

const router = Router();

const createListingSchema = z.object({
  produceType: z.string().min(2),
  grade: z.string().min(1),
  quantityTotal: z.coerce.number().positive(),
  unit: z.string().min(1),
  harvestDate: z.string(),
  price: z.coerce.number().positive(),
  pickupArea: z.string().min(2),
  imageUrl: z.string().optional(),
});

const stockSchema = z.object({
  addQuantity: z.coerce.number().refine((v) => v !== 0, 'Quantity change cannot be 0'),
  reason: z.string().min(2).optional(),
});

router.get('/', list);
router.get('/my', authenticate, requireRole('VENDOR'), myListings);
router.get('/:id', getOne);
router.post(
  '/',
  authenticate,
  requireRole('VENDOR'),
  uploadDoc.single('image'),
  validate(createListingSchema),
  create
);
router.patch(
  '/:id/stock',
  authenticate,
  requireRole('VENDOR'),
  validate(stockSchema),
  adjustStock
);

export default router;