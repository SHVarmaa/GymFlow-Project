import { Router } from 'express';
import { authenticate } from '@/middleware/auth';
import {
  listPosts,
  createPost,
  deletePost,
  likePost,
  unlikePost,
  createComment,
  listComments,
} from '@/controllers/community.controller';

const router = Router();

router.use(authenticate);

router.get('/posts', listPosts);
router.post('/posts', createPost);
router.delete('/posts/:id', deletePost);
router.post('/posts/:id/like', likePost);
router.delete('/posts/:id/like', unlikePost);
router.post('/posts/:id/comments', createComment);
router.get('/posts/:id/comments', listComments);

export default router;
