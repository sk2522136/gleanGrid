import { Router } from 'express';
import { z } from 'zod';
import {
  uploadDocument,
  myStatus,
  reviewQueue,
  reviewVendor,
} from '../controllers/verificationController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { uploadDoc } from '../middleware/uploadMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const reviewSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  note: z.string().min(2).optional(),
});

router.post(
  '/documents',
  authenticate,
  requireRole('VENDOR'),
  uploadDoc.single('file'),
  uploadDocument
);

router.get('/my-status', authenticate, requireRole('VENDOR'), myStatus);
router.get('/queue', authenticate, requireRole('VERIFIER', 'ADMIN'), reviewQueue);

router.patch(
  '/:vendorProfileId/review',
  authenticate,
  requireRole('VERIFIER'),
  validate(reviewSchema),
  reviewVendor
);

export default router;