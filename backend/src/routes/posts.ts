import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import { z } from 'zod';
import { Post } from '../models/Post';
import { Comment } from '../models/Comment';
import { User } from '../models/User';
import { requireAuth, requireActive } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';
import { sequelize } from '../config/database';

const router = Router();

const createPostSchema = z.object({
  title: z.string().min(3).max(200),
  body: z.string().min(10),
});

const createCommentSchema = z.object({
  body: z.string().min(1).max(2000),
});

// GET /api/posts — public, paginated, searchable
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 10));
    const offset = (page - 1) * limit;
    const search = (req.query.search as string | undefined)?.trim();

    const where: any = {};
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { body: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows: posts, count } = await Post.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'avatarUrl', 'role', 'isVerified'],
        },
        {
          model: Comment,
          as: 'comments',
          attributes: ['id'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
      distinct: true,
    });

    const data = posts.map((post) => {
      const json = post.toJSON() as any;
      return {
        ...json,
        commentCount: json.comments?.length ?? 0,
        comments: undefined,
      };
    });

    res.json({
      success: true,
      data,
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

// GET /api/posts/:id — public
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const post = await Post.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'avatarUrl', 'role', 'isVerified'],
        },
        {
          model: Comment,
          as: 'comments',
          include: [
            {
              model: User,
              as: 'author',
              attributes: ['id', 'name', 'avatarUrl', 'role', 'isVerified'],
            },
          ],
          order: [['createdAt', 'ASC']],
        },
      ],
    });

    if (!post) {
      res.status(404).json({ success: false, error: 'Post not found' });
      return;
    }

    res.json({ success: true, data: post });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/posts — authenticated + active
router.post(
  '/',
  requireAuth,
  requireActive,
  uploadSingle,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = createPostSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, error: parsed.error.flatten() });
        return;
      }

      const post = await Post.create({
        authorId: req.user!.id,
        title: parsed.data.title,
        body: parsed.data.body,
        imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
      });

      const full = await Post.findByPk(post.id, {
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'name', 'avatarUrl', 'role', 'isVerified'],
          },
        ],
      });

      res.status(201).json({ success: true, data: full });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// DELETE /api/posts/:id — author or ADMIN
router.delete(
  '/:id',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const post = await Post.findByPk(req.params.id);
      if (!post) {
        res.status(404).json({ success: false, error: 'Post not found' });
        return;
      }

      if (post.authorId !== req.user!.id && req.user!.role !== 'ADMIN') {
        res.status(403).json({ success: false, error: 'Not authorised to delete this post' });
        return;
      }

      await post.destroy();
      res.json({ success: true, message: 'Post deleted' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// POST /api/posts/:id/comments — authenticated + active
router.post(
  '/:id/comments',
  requireAuth,
  requireActive,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const post = await Post.findByPk(req.params.id);
      if (!post) {
        res.status(404).json({ success: false, error: 'Post not found' });
        return;
      }

      const parsed = createCommentSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, error: parsed.error.flatten() });
        return;
      }

      const comment = await Comment.create({
        postId: post.id,
        authorId: req.user!.id,
        body: parsed.data.body,
      });

      const full = await Comment.findByPk(comment.id, {
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'name', 'avatarUrl', 'role', 'isVerified'],
          },
        ],
      });

      res.status(201).json({ success: true, data: full });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// DELETE /api/posts/:id/comments/:commentId — author or ADMIN
router.delete(
  '/:id/comments/:commentId',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const comment = await Comment.findOne({
        where: { id: req.params.commentId, postId: req.params.id },
      });

      if (!comment) {
        res.status(404).json({ success: false, error: 'Comment not found' });
        return;
      }

      if (comment.authorId !== req.user!.id && req.user!.role !== 'ADMIN') {
        res.status(403).json({ success: false, error: 'Not authorised to delete this comment' });
        return;
      }

      await comment.destroy();
      res.json({ success: true, message: 'Comment deleted' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

export default router;
