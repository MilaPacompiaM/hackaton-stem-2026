import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { Op } from 'sequelize';
import { User } from '../models/User';
import { Interest } from '../models/Interest';
import { MenteeMentor } from '../models/MenteeMentor';
import { MenteeCareerProgress } from '../models/MenteeCareerProgress';
import { CareerPath } from '../models/CareerPath';
import { CareerPathModule } from '../models/CareerPathModule';
import { Redemption } from '../models/Redemption';
import { Prize } from '../models/Prize';
import { requireAuth, requireActive } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';

const router = Router();

const updateProfileSchema = z.object({
  bio: z.string().max(1000).optional(),
  interests: z.array(z.number().int()).optional(),
});

// GET /api/users/me/profile
router.get(
  '/me/profile',
  requireAuth,
  requireActive,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const user = await User.findByPk(req.user!.id, {
        include: [{ model: Interest, as: 'interests', through: { attributes: [] } }],
        attributes: { exclude: ['passwordHash'] },
      });

      if (!user) {
        res.status(404).json({ success: false, error: 'User not found' });
        return;
      }

      // Assigned mentor (for MENTEE)
      let mentor: User | null = null;
      if (user.role === 'MENTEE') {
        const assignment = await MenteeMentor.findOne({
          where: { menteeId: user.id },
          include: [
            {
              model: User,
              as: 'mentor',
              attributes: { exclude: ['passwordHash'] },
              include: [{ model: Interest, as: 'interests', through: { attributes: [] } }],
            },
          ],
        });
        mentor = (assignment as any)?.mentor ?? null;
      }

      // Career progress summary (for MENTEE)
      let careerProgressSummary: any[] = [];
      if (user.role === 'MENTEE') {
        const progress = await MenteeCareerProgress.findAll({
          where: { menteeId: user.id },
          include: [
            {
              model: CareerPathModule,
              as: 'module',
              include: [{ model: CareerPath, as: 'careerPath' }],
            },
          ],
        });
        careerProgressSummary = progress.map((p) => ({
          moduleId: p.moduleId,
          completedAt: p.completedAt,
          module: (p as any).module,
        }));
      }

      // Redemption history (for MENTEE)
      let redemptions: any[] = [];
      if (user.role === 'MENTEE') {
        redemptions = await Redemption.findAll({
          where: { menteeId: user.id },
          include: [{ model: Prize, as: 'prize' }],
          order: [['createdAt', 'DESC']],
        });
      }

      res.json({
        success: true,
        data: {
          ...user.toJSON(),
          mentor,
          careerProgressSummary,
          redemptions,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// PATCH /api/users/me/profile
router.patch(
  '/me/profile',
  requireAuth,
  requireActive,
  uploadSingle,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = updateProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, error: parsed.error.flatten() });
        return;
      }

      const user = await User.findByPk(req.user!.id);
      if (!user) {
        res.status(404).json({ success: false, error: 'User not found' });
        return;
      }

      const updates: Partial<{ bio: string; avatarUrl: string }> = {};
      if (parsed.data.bio !== undefined) updates.bio = parsed.data.bio;
      if (req.file) updates.avatarUrl = `/uploads/${req.file.filename}`;

      await user.update(updates);

      if (parsed.data.interests && parsed.data.interests.length > 0) {
        const foundInterests = await Interest.findAll({
          where: { id: { [Op.in]: parsed.data.interests } },
        });
        await (user as any).$set('interests', foundInterests);
      }

      const updated = await User.findByPk(user.id, {
        include: [{ model: Interest, as: 'interests', through: { attributes: [] } }],
        attributes: { exclude: ['passwordHash'] },
      });

      res.json({ success: true, data: updated });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// POST /api/users/me/mentor
router.post(
  '/me/mentor',
  requireAuth,
  requireActive,
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (req.user!.role !== 'MENTEE') {
        res.status(403).json({ success: false, error: 'Only mentees can assign a mentor' });
        return;
      }

      const { mentorId } = req.body;
      if (!mentorId) {
        res.status(400).json({ success: false, error: 'mentorId is required' });
        return;
      }

      const mentor = await User.findOne({ where: { id: mentorId, role: 'MENTOR', status: 'ACTIVE' } });
      if (!mentor) {
        res.status(404).json({ success: false, error: 'Mentor not found' });
        return;
      }

      const [record, created] = await MenteeMentor.findOrCreate({
        where: { menteeId: req.user!.id },
        defaults: { mentorId },
      });

      if (!created) {
        await record.update({ mentorId });
      }

      res.json({ success: true, data: record });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// DELETE /api/users/me/mentor
router.delete(
  '/me/mentor',
  requireAuth,
  requireActive,
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (req.user!.role !== 'MENTEE') {
        res.status(403).json({ success: false, error: 'Only mentees can remove a mentor assignment' });
        return;
      }

      const deleted = await MenteeMentor.destroy({ where: { menteeId: req.user!.id } });
      if (!deleted) {
        res.status(404).json({ success: false, error: 'No mentor assignment found' });
        return;
      }

      res.json({ success: true, message: 'Mentor assignment removed' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

export default router;
