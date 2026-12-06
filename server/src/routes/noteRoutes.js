import { Router } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { sanitizeText } from '../utils/sanitize.js';

const router = Router();
const noteSchema = z.object({ content: z.string().min(1).max(500) });

router.post(
  '/order/:orderId',
  authenticate,
  requireRole('BUYER', 'VENDOR'),
  validate(noteSchema),
  async (req, res, next) => {
    try {
      const orderId = Number(req.params.orderId);
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { listing: { include: { vendorProfile: true } } },
      });

      if (!order) return res.status(404).json({ error: 'Order not found' });

      const isParticipant =
        order.buyerId === req.user.userId ||
        order.listing.vendorProfile.userId === req.user.userId;

      if (!isParticipant) return res.status(403).json({ error: 'Forbidden' });

      const note = await prisma.note.create({
        data: {
          authorId: req.user.userId,
          orderId,
          content: sanitizeText(req.body.content),
        },
        include: { author: { select: { id: true, name: true, role: true } } },
      });

      res.status(201).json({ note });
    } catch (err) {
      next(err);
    }
  }
);

export default router;