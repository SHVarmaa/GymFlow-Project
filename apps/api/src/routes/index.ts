import { Router } from 'express';
import authRoutes from './auth';
import userRoutes from './users';
import attendanceRoutes from './attendance';
import workoutRoutes from './workout';
import progressRoutes from './progress';
import subscriptionRoutes from './subscriptions';
import paymentRoutes from './payments';
import communityRoutes from './community';
import notificationRoutes from './notifications';
import reportRoutes from './reports';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/workouts', workoutRoutes);
router.use('/progress', progressRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/payments', paymentRoutes);
router.use('/community', communityRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);

export default router;
