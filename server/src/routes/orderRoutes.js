import { Router } from 'express';
import { z } from 'zod';
import {
  createOrder,
  myOrders,
  updateStatus,
  vendorLedger,
} from '../controllers/orderController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createOrderSchema = z.object({
  listingId: z.number().int().positive(),
  quantity: z.number().positive(),
});

const statusSchema = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED']),
});

router.post('/', authenticate, requireRole('BUYER'), validate(createOrderSchema), createOrder);
router.get('/my', authenticate, requireRole('BUYER', 'VENDOR'), myOrders);
router.get('/ledger', authenticate, requireRole('VENDOR'), vendorLedger);
router.patch('/:id/status', authenticate, requireRole('BUYER', 'VENDOR'), validate(statusSchema), updateStatus);

export default router;