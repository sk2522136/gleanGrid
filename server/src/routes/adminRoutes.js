import { Router } from 'express';
import { z } from 'zod';
import { createVerifier, listUsers, getActivity } from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createVerifierSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

router.use(authenticate, requireRole('ADMIN'));

router.post('/verifiers', validate(createVerifierSchema), createVerifier);
router.get('/users', listUsers);
router.get('/activity', getActivity);

export default router;