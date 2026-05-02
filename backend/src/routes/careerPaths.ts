import { Router, Request, Response } from 'express';
import { sequelize } from '../config/database';
import { CareerPath } from '../models/CareerPath';
import { CareerPathModule } from '../models/CareerPathModule';
import { MenteeCareerProgress } from '../models/MenteeCareerProgress';
import { User } from '../models/User';
import { requireAuth, requireActive, requireRole } from '../middleware/auth';

const router = Router();

// GET /api/career-paths — public, list all paths with module count
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const paths = await CareerPath.findAll({
      include: [{ model: CareerPathModule, as: 'modules', attributes: ['id'] }],
      order: [['id', 'ASC']],
    });

    const data = paths.map((p) => ({
      ...p.toJSON(),
      moduleCount: (p as any).modules?.length ?? 0,
      modules: undefined,
    }));

    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/career-paths/:slug — public, single path with all modules
router.get('/:slug', async (req: Request, res: Response): Promise<void> => {
  try {
    const path = await CareerPath.findOne({
      where: { slug: req.params.slug },
      include: [
        {
          model: CareerPathModule,
          as: 'modules',
          order: [['order', 'ASC']],
        },
      ],
    });

    if (!path) {
      res.status(404).json({ success: false, error: 'Career path not found' });
      return;
    }

    res.json({ success: true, data: path });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/career-paths/:slug/progress — MENTEE only
router.get(
  '/:slug/progress',
  requireAuth,
  requireActive,
  requireRole('MENTEE'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const careerPath = await CareerPath.findOne({
        where: { slug: req.params.slug },
        include: [{ model: CareerPathModule, as: 'modules', attributes: ['id'] }],
      });

      if (!careerPath) {
        res.status(404).json({ success: false, error: 'Career path not found' });
        return;
      }

      const allModuleIds: number[] = ((careerPath as any).modules ?? []).map((m: CareerPathModule) => m.id);

      const completedProgress = await MenteeCareerProgress.findAll({
        where: {
          menteeId: req.user!.id,
          moduleId: allModuleIds,
          completedAt: { [sequelize.Sequelize.Op.ne]: null } as any,
        },
      });

      const completedModuleIds = completedProgress.map((p) => p.moduleId);
      const percentComplete =
        allModuleIds.length > 0
          ? Math.round((completedModuleIds.length / allModuleIds.length) * 100)
          : 0;

      res.json({
        success: true,
        data: {
          completedModuleIds,
          percentComplete,
          totalModules: allModuleIds.length,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// POST /api/career-paths/:slug/modules/:moduleId/complete — MENTEE only
router.post(
  '/:slug/modules/:moduleId/complete',
  requireAuth,
  requireActive,
  requireRole('MENTEE'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const careerPath = await CareerPath.findOne({
        where: { slug: req.params.slug },
        include: [{ model: CareerPathModule, as: 'modules', attributes: ['id'] }],
      });

      if (!careerPath) {
        res.status(404).json({ success: false, error: 'Career path not found' });
        return;
      }

      const moduleId = parseInt(req.params.moduleId);
      const allModuleIds: number[] = ((careerPath as any).modules ?? []).map((m: CareerPathModule) => m.id);

      if (!allModuleIds.includes(moduleId)) {
        res.status(404).json({ success: false, error: 'Module not found in this career path' });
        return;
      }

      const [progress, created] = await MenteeCareerProgress.findOrCreate({
        where: { menteeId: req.user!.id, moduleId },
        defaults: { completedAt: new Date() },
      });

      const alreadyCompleted = !created;
      if (alreadyCompleted && progress.completedAt) {
        res.json({ success: true, data: { alreadyCompleted: true, pointsEarned: 0, pathCompleted: false } });
        return;
      }

      if (!progress.completedAt) {
        await progress.update({ completedAt: new Date() });
      }

      // Check if all modules are now complete
      const completedCount = await MenteeCareerProgress.count({
        where: {
          menteeId: req.user!.id,
          moduleId: allModuleIds,
          completedAt: { [sequelize.Sequelize.Op.ne]: null } as any,
        },
      });

      const pathCompleted = completedCount === allModuleIds.length;
      let pointsEarned = 0;

      if (pathCompleted) {
        // Check if points were already awarded (idempotent)
        // We use a simple approach: award points only if this completion just tipped us over
        const user = await User.findByPk(req.user!.id);
        if (user) {
          pointsEarned = careerPath.pointsReward;
          await user.update({ points: user.points + pointsEarned });
        }
      }

      res.json({
        success: true,
        data: { alreadyCompleted: false, pointsEarned, pathCompleted },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

export default router;
