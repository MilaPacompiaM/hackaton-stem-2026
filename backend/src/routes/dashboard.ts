import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import { User } from '../models/User';
import { MenteeMentor } from '../models/MenteeMentor';
import { CareerPath } from '../models/CareerPath';
import { CareerPathModule } from '../models/CareerPathModule';
import { MenteeCareerProgress } from '../models/MenteeCareerProgress';
import { QuizResult } from '../models/QuizResult';
import { Interest } from '../models/Interest';
import { requireAuth, requireActive, requireRole } from '../middleware/auth';

const router = Router();

// GET /api/dashboard/stats — public
router.get('/stats', async (_req: Request, res: Response): Promise<void> => {
  try {
    const [totalMentees, totalMentors] = await Promise.all([
      User.count({ where: { role: 'MENTEE', status: 'ACTIVE' } }),
      User.count({ where: { role: 'MENTOR', status: 'ACTIVE' } }),
    ]);

    // Count mentees who have completed all modules in at least one career path
    const allPaths = await CareerPath.findAll({
      include: [{ model: CareerPathModule, as: 'modules', attributes: ['id'] }],
    });

    let totalCompletedPaths = 0;
    for (const path of allPaths) {
      const moduleIds: number[] = ((path as any).modules ?? []).map((m: CareerPathModule) => m.id);
      if (moduleIds.length === 0) continue;

      // Find mentees who completed every module in this path
      const mentees = await User.findAll({ where: { role: 'MENTEE', status: 'ACTIVE' }, attributes: ['id'] });
      for (const mentee of mentees) {
        const completedCount = await MenteeCareerProgress.count({
          where: {
            menteeId: mentee.id,
            moduleId: moduleIds,
            completedAt: { [Op.ne]: null },
          },
        });
        if (completedCount === moduleIds.length) {
          totalCompletedPaths++;
        }
      }
    }

    res.json({ success: true, data: { totalMentees, totalMentors, totalCompletedPaths } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/dashboard/mentee — MENTEE only
router.get(
  '/mentee',
  requireAuth,
  requireActive,
  requireRole('MENTEE'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const menteeId = req.user!.id;

      // Fetch user
      const user = await User.findByPk(menteeId, { attributes: ['id', 'points', 'name'] });
      if (!user) {
        res.status(404).json({ success: false, error: 'User not found' });
        return;
      }

      // Assigned mentor
      const assignment = await MenteeMentor.findOne({
        where: { menteeId },
        include: [
          {
            model: User,
            as: 'mentor',
            attributes: { exclude: ['passwordHash'] },
            include: [{ model: Interest, as: 'interests', through: { attributes: [] } }],
          },
        ],
      });
      const mentor = (assignment as any)?.mentor ?? null;

      // Active career path: path where mentee has >= 1 completed module but not all
      const allPaths = await CareerPath.findAll({
        include: [{ model: CareerPathModule, as: 'modules', attributes: ['id'] }],
        order: [['id', 'ASC']],
      });

      let activeCareerPath: any = null;

      for (const path of allPaths) {
        const moduleIds: number[] = ((path as any).modules ?? []).map((m: CareerPathModule) => m.id);
        if (moduleIds.length === 0) continue;

        const completedCount = await MenteeCareerProgress.count({
          where: {
            menteeId,
            moduleId: moduleIds,
            completedAt: { [Op.ne]: null },
          },
        });

        if (completedCount > 0 && completedCount < moduleIds.length) {
          activeCareerPath = {
            path: { id: path.id, title: path.title, slug: path.slug, description: path.description, pointsReward: path.pointsReward },
            progress: Math.round((completedCount / moduleIds.length) * 100),
            completedModules: completedCount,
            totalModules: moduleIds.length,
          };
          break;
        }
      }

      // Fallback: use career path from latest quiz result
      if (!activeCareerPath) {
        const quizResult = await QuizResult.findOne({
          where: { menteeId },
          include: [{ model: CareerPath, as: 'careerPath', include: [{ model: CareerPathModule, as: 'modules', attributes: ['id'] }] }],
          order: [['createdAt', 'DESC']],
        });

        if (quizResult && (quizResult as any).careerPath) {
          const path: CareerPath = (quizResult as any).careerPath;
          const moduleIds: number[] = ((path as any).modules ?? []).map((m: CareerPathModule) => m.id);
          const completedCount = await MenteeCareerProgress.count({
            where: {
              menteeId,
              moduleId: moduleIds,
              completedAt: { [Op.ne]: null },
            },
          });

          activeCareerPath = {
            path: { id: path.id, title: path.title, slug: path.slug, description: path.description, pointsReward: path.pointsReward },
            progress: moduleIds.length > 0 ? Math.round((completedCount / moduleIds.length) * 100) : 0,
            completedModules: completedCount,
            totalModules: moduleIds.length,
          };
        }
      }

      // Platform stats
      const [totalMentees, totalMentors] = await Promise.all([
        User.count({ where: { role: 'MENTEE', status: 'ACTIVE' } }),
        User.count({ where: { role: 'MENTOR', status: 'ACTIVE' } }),
      ]);

      let totalCompletedPaths = 0;
      for (const path of allPaths) {
        const moduleIds: number[] = ((path as any).modules ?? []).map((m: CareerPathModule) => m.id);
        if (moduleIds.length === 0) continue;
        const mentees = await User.findAll({ where: { role: 'MENTEE', status: 'ACTIVE' }, attributes: ['id'] });
        for (const m of mentees) {
          const completedCount = await MenteeCareerProgress.count({
            where: { menteeId: m.id, moduleId: moduleIds, completedAt: { [Op.ne]: null } },
          });
          if (completedCount === moduleIds.length) totalCompletedPaths++;
        }
      }

      // Leaderboard — top 10 mentees by points
      const leaderboard = await User.findAll({
        where: { role: 'MENTEE', status: 'ACTIVE' },
        attributes: ['id', 'name', 'avatarUrl', 'points'],
        order: [['points', 'DESC']],
        limit: 10,
      });

      const leaderboardData = leaderboard.map((u, idx) => ({
        rank: idx + 1,
        id: u.id,
        name: u.name,
        avatarUrl: u.avatarUrl,
        points: u.points,
      }));

      res.json({
        success: true,
        data: {
          points: user.points,
          mentor,
          activeCareerPath,
          platformStats: { totalMentees, totalMentors, totalCompletedPaths },
          leaderboard: leaderboardData,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

export default router;
