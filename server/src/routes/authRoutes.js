import { Router } from 'express';
import { z } from 'zod';
import { register, login, me } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['BUYER', 'VENDOR']),
  farmName: z.string().min(2).optional(),
  area: z.string().min(2).optional(),
}).refine(
  (data) => data.role !== 'VENDOR' || (data.farmName && data.area),
  { message: 'farmName and area are required for VENDOR registration' }
);

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/register', validate(registerSchema), register);
router.post('/login', loginLimiter, validate(loginSchema), login);
router.get('/me', authenticate, me);

export default router;