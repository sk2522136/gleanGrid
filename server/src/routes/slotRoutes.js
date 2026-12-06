import { Router } from 'express';
import { z } from 'zod';
import { createSlot, getVendorSlots, bookSlot } from '../controllers/slotController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createSlotSchema = z.object({
  slotStart: z.string(),
  slotEnd: z.string(),
  capacity: z.number().int().positive(),
});

const bookSlotSchema = z.object({
  orderId: z.number().int().positive(),
  slotId: z.number().int().positive(),
});

router.post('/', authenticate, requireRole('VENDOR'), validate(createSlotSchema), createSlot);
router.get('/vendor/:vendorProfileId', authenticate, getVendorSlots);
router.post('/book', authenticate, requireRole('BUYER'), validate(bookSlotSchema), bookSlot);

export default router;