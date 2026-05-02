import { Router } from 'express';
import authRoutes from './auth';
import mentorRoutes from './mentors';
import userRoutes from './users';
import careerPathRoutes from './careerPaths';
import quizRoutes from './quiz';
import postRoutes from './posts';
import dashboardRoutes from './dashboard';
import prizesRoutes from './prizes';
import adminRoutes from './admin';

const router = Router();

router.use('/auth', authRoutes);
router.use('/mentors', mentorRoutes);
router.use('/users', userRoutes);
router.use('/career-paths', careerPathRoutes);
router.use('/quiz', quizRoutes);
router.use('/posts', postRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/prizes', prizesRoutes);
router.use('/admin', adminRoutes);

export default router;
