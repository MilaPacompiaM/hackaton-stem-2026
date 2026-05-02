import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Op } from 'sequelize';
import { User } from '../models/User';
import { Interest } from '../models/Interest';
import { requireAuth } from '../middleware/auth';
import { signTokens } from '../middleware/auth';
import { config } from '../config/env';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8),
  school: z.string().optional(),
  yearLevel: z.coerce.number().int().min(1).max(13).optional(),
  whyMentor: z.string().optional(),
  motivation: z.string().optional(),
  interests: z.array(z.union([z.number().int(), z.string()])).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten() });
      return;
    }

    const { name, email, password, school, yearLevel, whyMentor, motivation, interests } = parsed.data;

    const existing = await User?.findOne({ where: { email } });
    if (existing) {
      res.status(409).json({ success: false, error: 'Email already in use' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User?.create({
      name,
      email,
      passwordHash,
      role: 'MENTEE',
      status: 'PENDING',
      school: school ?? null,
      yearLevel: yearLevel ?? null,
      whyMentor: whyMentor ?? motivation ?? null,
    });

    if (interests && interests.length > 0) {
      const stringInterests = interests.filter((i) => typeof i === 'string') as string[];
      const numericInterests = interests.filter((i) => typeof i === 'number') as number[];

      const found: Interest[] = [];
      if (stringInterests.length > 0) {
        const byName = await Interest.findAll({ where: { name: { [Op.in]: stringInterests } } });
        found.push(...byName);
      }
      if (numericInterests.length > 0) {
        const byId = await Interest.findAll({ where: { id: { [Op.in]: numericInterests } } });
        found.push(...byId);
      }
      if (found.length > 0) await (user as any).$set('interests', found);
    }

    res.status(201).json({ success: true, message: 'Registration submitted. Awaiting admin approval.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten() });
      return;
    }

    const { email, password } = parsed.data;
    const user = await User?.findOne({
      where: { email },
      include: [{ model: Interest, as: 'interests', through: { attributes: [] } }],
    });

    if (!user) {
      res.status(401).json({ success: false, error: 'Invalid email or password' });
      return;
    }

    const valid = await bcrypt.compare(password, user?.passwordHash);
    if (!valid) {
      res.status(401).json({ success: false, error: 'Invalid email or password' });
      return;
    }

    if (user?.status === 'PENDING') {
      res.status(403).json({ success: false, pendingApproval: true, error: 'Your account is awaiting admin approval' });
      return;
    }

    if (user?.status === 'DECLINED') {
      res.status(403).json({ success: false, declined: true, error: 'Your account application has been declined' });
      return;
    }

    const { accessToken, refreshToken } = signTokens({
      id: user?.id,
      role: user?.role,
      status: user?.status,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      data: {
        accessToken,
        user: {
          id: user?.id,
          name: user?.name,
          email: user?.email,
          role: user?.role,
          status: user?.status,
          avatarUrl: user?.avatarUrl,
          bio: user?.bio,
          school: user?.school,
          yearLevel: user?.yearLevel,
          isVerified: user?.isVerified,
          points: user?.points,
          interests: (user as any).interests ?? [],
        },
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      res.status(401).json({ success: false, error: 'No refresh token' });
      return;
    }

    let payload: { id: string };
    try {
      payload = jwt.verify(token, config.jwt.refreshSecret) as { id: string };
    } catch {
      res.status(401).json({ success: false, error: 'Invalid or expired refresh token' });
      return;
    }

    const user = await User?.findByPk(payload.id);
    if (!user) {
      res.status(401).json({ success: false, error: 'User not found' });
      return;
    }

    const { accessToken, refreshToken: newRefreshToken } = signTokens({
      id: user?.id,
      role: user?.role,
      status: user?.status,
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ success: true, data: { accessToken } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/logout
router.post('/logout', (_req: Request, res: Response): void => {
  res.clearCookie('refreshToken');
  res.json({ success: true });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User?.findByPk(req.user!.id, {
      include: [{ model: Interest, as: 'interests', through: { attributes: [] } }],
      attributes: { exclude: ['passwordHash'] },
    });

    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    res.json({ success: true, data: { user } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
