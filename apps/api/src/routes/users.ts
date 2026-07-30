import { Router } from 'express';
import { authenticate } from '@/middleware/auth';
import { requireRole } from '@/middleware/rbac';
import {
  listUsers,
  getUser,
  getProfile,
  createUser,
  updateUser,
  deleteUser,
} from '@/controllers/users.controller';

const router = Router();

router.use(authenticate);

router.get('/profile', getProfile);

router.get('/', listUsers);
router.post('/', requireRole('ORG_ADMIN', 'BRANCH_OWNER'), createUser);

router.get('/:id', getUser);
router.put('/:id', updateUser);
router.delete('/:id', requireRole('ORG_ADMIN', 'SUPER_ADMIN'), deleteUser);

export default router;
