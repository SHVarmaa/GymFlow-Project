import { Router } from 'express';
import { authenticate } from '@/middleware/auth';
import {
  listNotifications,
  markAsRead,
  markAllAsRead,
} from '@/controllers/notification.controller';

const router = Router();

router.use(authenticate);

router.get('/', listNotifications);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);

export default router;
