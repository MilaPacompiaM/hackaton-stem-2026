import { Router, Request, Response } from 'express';
import { Prize } from '../models/Prize';
import { Redemption } from '../models/Redemption';
import { User } from '../models/User';
import { requireAuth, requireActive, requireRole } from '../middleware/auth';

const router = Router();

// GET /api/prizes — public
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const prizes = await Prize.findAll({ order: [['pointsCost', 'ASC']] });
    res.json({ success: true, data: prizes });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/prizes/redeem/:prizeId — MENTEE only
router.post(
  '/redeem/:prizeId',
  requireAuth,
  requireActive,
  requireRole('MENTEE'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const prize = await Prize.findByPk(req.params.prizeId);
      if (!prize) {
        res.status(404).json({ success: false, error: 'Prize not found' });
        return;
      }

      if (prize.quantity <= 0) {
        res.status(409).json({ success: false, error: 'Prize is out of stock' });
        return;
      }

      const user = await User.findByPk(req.user!.id);
      if (!user) {
        res.status(404).json({ success: false, error: 'User not found' });
        return;
      }

      if (user.points < prize.pointsCost) {
        res.status(400).json({
          success: false,
          error: `Insufficient points. You have ${user.points} but need ${prize.pointsCost}.`,
        });
        return;
      }

      // Deduct points, decrement quantity, create redemption record
      await prize.update({ quantity: prize.quantity - 1 });
      await user.update({ points: user.points - prize.pointsCost });
      await Redemption.create({
        menteeId: user.id,
        prizeId: prize.id,
        pointsSpent: prize.pointsCost,
      });

      res.json({
        success: true,
        data: {
          newPointsBalance: user.points - prize.pointsCost,
          prize,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// GET /api/prizes/my-redemptions — MENTEE only
router.get(
  '/my-redemptions',
  requireAuth,
  requireActive,
  requireRole('MENTEE'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const redemptions = await Redemption.findAll({
        where: { menteeId: req.user!.id },
        include: [{ model: Prize, as: 'prize' }],
        order: [['createdAt', 'DESC']],
      });

      res.json({ success: true, data: redemptions });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

export default router;
