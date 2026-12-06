import { Router } from 'express';
import prisma from '../utils/prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    res.json({ notifications });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/read', authenticate, async (req, res, next) => {
  try {
    const updated = await prisma.notification.updateMany({
      where: { id: Number(req.params.id), userId: req.user.userId },
      data: { isRead: true },
    });
    res.json({ updated: updated.count > 0 });
  } catch (err) {
    next(err);
  }
});

export default router;