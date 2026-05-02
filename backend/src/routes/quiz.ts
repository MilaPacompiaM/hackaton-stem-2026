import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { CareerPath } from '../models/CareerPath';
import { QuizResult } from '../models/QuizResult';
import { requireAuth, requireActive, requireRole } from '../middleware/auth';
import { quizQuestions } from '../seeds/careerPaths';

const router = Router();

const submitSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.number().int(),
      optionId: z.string(),
    })
  ).min(1),
});

// GET /api/quiz/questions
router.get(
  '/questions',
  requireAuth,
  requireActive,
  requireRole('MENTEE'),
  (_req: Request, res: Response): void => {
    res.json({ success: true, data: quizQuestions });
  }
);

// POST /api/quiz/submit
router.post(
  '/submit',
  requireAuth,
  requireActive,
  requireRole('MENTEE'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = submitSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, error: parsed.error.flatten() });
        return;
      }

      const { answers } = parsed.data;

      // Accumulate scores per career path slug
      const scores: Record<string, number> = {};

      for (const answer of answers) {
        const question = quizQuestions.find((q) => q.id === answer.questionId);
        if (!question) continue;

        const option = question.options.find((o) => o.id === answer.optionId);
        if (!option) continue;

        for (const [slug, score] of Object.entries(option.scores)) {
          scores[slug] = (scores[slug] ?? 0) + score;
        }
      }

      // Find slug with highest total score
      let bestSlug = '';
      let bestScore = -Infinity;
      for (const [slug, score] of Object.entries(scores)) {
        if (score > bestScore) {
          bestScore = score;
          bestSlug = slug;
        }
      }

      if (!bestSlug) {
        res.status(400).json({ success: false, error: 'Could not determine recommendation from answers' });
        return;
      }

      const careerPath = await CareerPath.findOne({ where: { slug: bestSlug } });
      if (!careerPath) {
        res.status(404).json({ success: false, error: `Career path "${bestSlug}" not found in database` });
        return;
      }

      // Upsert quiz result (one per mentee — replace latest)
      const existingResult = await QuizResult.findOne({ where: { menteeId: req.user!.id } });
      if (existingResult) {
        await existingResult.update({
          careerPathId: careerPath.id,
          answersJson: answers,
        });
      } else {
        await QuizResult.create({
          menteeId: req.user!.id,
          careerPathId: careerPath.id,
          answersJson: answers,
        });
      }

      res.json({
        success: true,
        data: {
          recommendation: careerPath,
          scores,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// GET /api/quiz/my-result
router.get(
  '/my-result',
  requireAuth,
  requireActive,
  requireRole('MENTEE'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await QuizResult.findOne({
        where: { menteeId: req.user!.id },
        include: [{ model: CareerPath, as: 'careerPath' }],
        order: [['createdAt', 'DESC']],
      });

      if (!result) {
        res.status(404).json({ success: false, error: 'No quiz result found' });
        return;
      }

      res.json({ success: true, data: result });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

export default router;
