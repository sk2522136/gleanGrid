import { Router } from 'express';
import { z } from 'zod';
import { create, list, getOne, myListings } from '../controllers/listingController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createListingSchema = z.object({
  produceType: z.string().min(2),
  grade: z.string().min(1),
  quantityTotal: z.number().positive(),
  unit: z.string().min(1),
  harvestDate: z.string(),
  price: z.number().positive(),
  pickupArea: z.string().min(2),
});

router.get('/', list);
router.get('/my', authenticate, requireRole('VENDOR'), myListings);
router.get('/:id', getOne);
router.post('/', authenticate, requireRole('VENDOR'), validate(createListingSchema), create);

export default router;