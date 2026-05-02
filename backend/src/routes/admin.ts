import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { Interest } from '../models/Interest';
import { Prize } from '../models/Prize';
import { requireAuth, requireActive, requireRole } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';
import { sendApprovalEmail, sendDeclineEmail } from '../services/email';

const router = Router();

const guard = [requireAuth, requireActive, requireRole('ADMIN')];

// GET /api/admin/mentees?status=PENDING|ACTIVE|DECLINED
router.get('/mentees', ...guard, async (req: Request, res: Response): Promise<void> => {
  try {
    const status = req.query.status as string | undefined;
    const where: any = { role: 'MENTEE' };
    if (status && ['PENDING', 'ACTIVE', 'DECLINED'].includes(status)) {
      where.status = status;
    }

    const mentees = await User.findAll({
      where,
      include: [{ model: Interest, as: 'interests', through: { attributes: [] } }],
      attributes: { exclude: ['passwordHash'] },
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, data: { mentees } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/admin/mentees/:id/approve
router.patch('/mentees/:id/approve', ...guard, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findOne({ where: { id: req.params.id, role: 'MENTEE' } });
    if (!user) {
      res.status(404).json({ success: false, error: 'Mentee not found' });
      return;
    }

    await user.update({ status: 'ACTIVE' });

    try {
      await sendApprovalEmail(user.email, user.name);
    } catch (emailErr) {
      console.error('Failed to send approval email:', emailErr);
    }

    res.json({ success: true, message: 'Mentee approved and notified' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/admin/mentees/:id/decline
router.patch('/mentees/:id/decline', ...guard, async (req: Request, res: Response): Promise<void> => {
  try {
    const { reason } = req.body;
    const user = await User.findOne({ where: { id: req.params.id, role: 'MENTEE' } });
    if (!user) {
      res.status(404).json({ success: false, error: 'Mentee not found' });
      return;
    }

    await user.update({ status: 'DECLINED' });

    try {
      await sendDeclineEmail(user.email, user.name, reason || 'No reason provided');
    } catch (emailErr) {
      console.error('Failed to send decline email:', emailErr);
    }

    res.json({ success: true, message: 'Mentee declined and notified' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/admin/prizes
router.get('/prizes', ...guard, async (_req: Request, res: Response): Promise<void> => {
  try {
    const prizes = await Prize.findAll({ order: [['createdAt', 'DESC']] });
    res.json({ success: true, data: { prizes } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/admin/prizes
router.post('/prizes', ...guard, uploadSingle, async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, pointsCost, quantity } = req.body;
    if (!name || pointsCost === undefined || quantity === undefined) {
      res.status(400).json({ success: false, error: 'name, pointsCost, and quantity are required' });
      return;
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const prize = await Prize.create({
      name,
      pointsCost: parseInt(pointsCost),
      quantity: parseInt(quantity),
      imageUrl,
    });

    res.status(201).json({ success: true, data: { prize } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/admin/prizes/:id
router.patch('/prizes/:id', ...guard, uploadSingle, async (req: Request, res: Response): Promise<void> => {
  try {
    const prize = await Prize.findByPk(req.params.id);
    if (!prize) {
      res.status(404).json({ success: false, error: 'Prize not found' });
      return;
    }

    const updates: any = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.pointsCost !== undefined) updates.pointsCost = parseInt(req.body.pointsCost);
    if (req.body.quantity !== undefined) updates.quantity = parseInt(req.body.quantity);
    if (req.file) updates.imageUrl = `/uploads/${req.file.filename}`;

    await prize.update(updates);
    res.json({ success: true, data: { prize } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/admin/prizes/:id
router.delete('/prizes/:id', ...guard, async (req: Request, res: Response): Promise<void> => {
  try {
    const deleted = await Prize.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      res.status(404).json({ success: false, error: 'Prize not found' });
      return;
    }
    res.json({ success: true, message: 'Prize deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
