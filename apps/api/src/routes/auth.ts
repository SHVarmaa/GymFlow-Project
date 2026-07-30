import { Router } from 'express';
import { authenticate } from '@/middleware/auth';
import {
  register,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
} from '@/controllers/auth.controller';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', authenticate, logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
