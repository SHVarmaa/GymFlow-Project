import { Router } from 'express';
import { authenticate } from '@/middleware/auth';
import {
  createLog,
  listLogs,
  createPhoto,
  listPhotos,
  getStats,
} from '@/controllers/progress.controller';

const router = Router();

router.use(authenticate);

router.post('/logs', createLog);
router.get('/logs', listLogs);

router.post('/photos', createPhoto);
router.get('/photos', listPhotos);

router.get('/stats', getStats);

export default router;
