import { Router } from 'express';
import { authenticate } from '@/middleware/auth';
import { requireRole } from '@/middleware/rbac';
import {
  listPlans,
  createPlan,
  updatePlan,
  deletePlan,
  subscribeMember,
  updateSubscriptionStatus,
  getMemberActiveSubscription,
  getExpiringSoon,
} from '@/controllers/subscription.controller';

const router = Router();

router.use(authenticate);

router.get('/plans', listPlans);
router.post('/plans', requireRole('ORG_ADMIN', 'BRANCH_OWNER', 'SUPER_ADMIN'), createPlan);
router.put('/plans/:id', requireRole('ORG_ADMIN', 'BRANCH_OWNER', 'SUPER_ADMIN'), updatePlan);
router.delete('/plans/:id', requireRole('ORG_ADMIN', 'SUPER_ADMIN'), deletePlan);

router.get(
  '/expiring-soon',
  requireRole('BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'),
  getExpiringSoon,
);

router.get('/member/:memberId/active', getMemberActiveSubscription);
router.post(
  '/member/:memberId/subscribe',
  requireRole('BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'),
  subscribeMember,
);

router.put(
  '/:id/status',
  requireRole('BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'),
  updateSubscriptionStatus,
);

export default router;
