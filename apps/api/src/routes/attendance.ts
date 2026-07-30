import { Router } from 'express';
import { authenticate } from '@/middleware/auth';
import { requireRole } from '@/middleware/rbac';
import {
  checkIn,
  checkOut,
  getToday,
  getMemberHistory,
  getStats,
} from '@/controllers/attendance.controller';

const router = Router();

router.use(authenticate);

router.post('/check-in', checkIn);
router.post('/check-out', checkOut);
router.get(
  '/today',
  requireRole('TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'),
  getToday,
);
router.get(
  '/stats',
  requireRole('BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'),
  getStats,
);
router.get('/member/:id', getMemberHistory);

export default router;
