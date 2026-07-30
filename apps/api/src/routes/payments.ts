import { Router } from 'express';
import { authenticate } from '@/middleware/auth';
import { requireRole } from '@/middleware/rbac';
import {
  createPayment,
  listPayments,
  getPaymentStats,
  updatePaymentStatus,
} from '@/controllers/payment.controller';

const router = Router();

router.use(authenticate);
router.use(requireRole('BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'));

router.get('/stats', getPaymentStats);
router.get('/', listPayments);
router.post('/', createPayment);
router.put('/:id/status', updatePaymentStatus);

export default router;
