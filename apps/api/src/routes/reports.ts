import { Router } from 'express';
import { authenticate } from '@/middleware/auth';
import { requireRole } from '@/middleware/rbac';
import {
  revenueReport,
  attendanceReport,
  membersReport,
  subscriptionsReport,
} from '@/controllers/reports.controller';

const router = Router();

router.use(authenticate);
router.use(requireRole('ORG_ADMIN', 'SUPER_ADMIN'));

router.get('/revenue', revenueReport);
router.get('/attendance', attendanceReport);
router.get('/members', membersReport);
router.get('/subscriptions', subscriptionsReport);

export default router;
