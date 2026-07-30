import { Router } from 'express';
import { authenticate } from '@/middleware/auth';
import { requireRole } from '@/middleware/rbac';
import {
  listTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  startSession,
  completeSession,
  listSessions,
  listExercises,
  createExercise,
} from '@/controllers/workout.controller';

const router = Router();

router.use(authenticate);

router.get('/exercises', listExercises);
router.post(
  '/exercises',
  requireRole('TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'),
  createExercise,
);

router.get('/templates', listTemplates);
router.post(
  '/templates',
  requireRole('TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'),
  createTemplate,
);
router.put(
  '/templates/:id',
  requireRole('TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'),
  updateTemplate,
);
router.delete(
  '/templates/:id',
  requireRole('TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'),
  deleteTemplate,
);

router.post('/sessions/start', startSession);
router.get('/sessions', listSessions);
router.put('/sessions/:id/complete', completeSession);

export default router;
