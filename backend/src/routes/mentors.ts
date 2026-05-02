import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import { User } from '../models/User';
import { Interest } from '../models/Interest';
import { MenteeMentor } from '../models/MenteeMentor';
import { sequelize } from '../config/database';

const router = Router();

// GET /api/mentors
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 12));
    const offset = (page - 1) * limit;
    const search = (req.query.search as string | undefined)?.trim();
    const interestIds: number[] = [];

    // Support ?interests[]=1&interests[]=2 or ?interests=1,2
    const rawInterests = req.query.interests;
    if (rawInterests) {
      const arr = Array.isArray(rawInterests) ? rawInterests : [rawInterests];
      for (const v of arr) {
        const n = parseInt(v as string);
        if (!isNaN(n)) interestIds.push(n);
      }
    }

    // Build where clause
    const where: any = { role: 'MENTOR', status: 'ACTIVE' };
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { bio: { [Op.iLike]: `%${search}%` } },
      ];
    }

    // Include clause
    const includeInterest: any = { model: Interest, as: 'interests', through: { attributes: [] } };
    if (interestIds.length > 0) {
      includeInterest.where = { id: { [Op.in]: interestIds } };
      includeInterest.required = true;
    }

    const { rows: mentors, count } = await User.findAndCountAll({
      where,
      include: [includeInterest],
      attributes: { exclude: ['passwordHash'] },
      limit,
      offset,
      distinct: true,
    });

    res.json({
      success: true,
      data: mentors,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/mentors/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const mentor = await User.findOne({
      where: { id: req.params.id, role: 'MENTOR', status: 'ACTIVE' },
      include: [{ model: Interest, as: 'interests', through: { attributes: [] } }],
      attributes: { exclude: ['passwordHash'] },
    });

    if (!mentor) {
      res.status(404).json({ success: false, error: 'Mentor not found' });
      return;
    }

    const menteeCount = await MenteeMentor.count({ where: { mentorId: mentor.id } });

    res.json({
      success: true,
      data: {
        ...mentor.toJSON(),
        menteeCount,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
