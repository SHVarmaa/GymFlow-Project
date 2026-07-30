import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

const createPostSchema = z.object({
  content: z.string().min(1).max(2000),
  mediaUrls: z.array(z.string().url()).default([]),
  branchId: z.string().uuid().optional(),
});

const listPostsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
  branchId: z.string().uuid().optional(),
});

const createCommentSchema = z.object({
  content: z.string().min(1).max(1000),
});

const listCommentsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(30),
});

const postSelect = {
  id: true,
  content: true,
  mediaUrls: true,
  likesCount: true,
  commentsCount: true,
  isPinned: true,
  branchId: true,
  orgId: true,
  createdAt: true,
  updatedAt: true,
  author: { select: { id: true, firstName: true, lastName: true, photoUrl: true, role: true } },
} satisfies Prisma.CommunityPostSelect;

export const listPosts = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listPostsSchema.parse(req.query);
    const { orgId, userId } = req.user;

    const where: Prisma.CommunityPostWhereInput = { orgId, isActive: true };
    if (query.branchId) {
      where.OR = [{ branchId: query.branchId }, { branchId: null }];
    }

    const skip = (query.page - 1) * query.limit;
    const [posts, total] = await Promise.all([
      prisma.communityPost.findMany({
        where,
        select: postSelect,
        skip,
        take: query.limit,
        orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
      }),
      prisma.communityPost.count({ where }),
    ]);

    const postIds = posts.map((p) => p.id);
    const userReactions = await prisma.postReaction.findMany({
      where: { postId: { in: postIds }, userId },
      select: { postId: true },
    });
    const likedPostIds = new Set(userReactions.map((r) => r.postId));

    const postsWithLikeStatus = posts.map((p) => ({
      ...p,
      isLiked: likedPostIds.has(p.id),
    }));

    res.json({
      success: true,
      data: {
        data: postsWithLikeStatus,
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const createPost = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = createPostSchema.parse(req.body);
    const { orgId, userId } = req.user;

    const post = await prisma.communityPost.create({
      data: {
        authorId: userId,
        orgId,
        branchId: body.branchId,
        content: body.content,
        mediaUrls: body.mediaUrls,
      },
      select: postSelect,
    });

    res.status(201).json({ success: true, data: { ...post, isLiked: false } });
  } catch (err) {
    next(err);
  }
};

export const deletePost = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const { orgId, userId, role } = req.user;

    const post = await prisma.communityPost.findFirst({ where: { id, orgId, isActive: true } });
    if (!post) {
      res.status(404).json({ success: false, error: 'Post not found' });
      return;
    }

    const canDelete =
      post.authorId === userId ||
      ['ORG_ADMIN', 'SUPER_ADMIN', 'BRANCH_OWNER'].includes(role);

    if (!canDelete) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    await prisma.communityPost.update({ where: { id }, data: { isActive: false } });
    res.json({ success: true, message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
};

export const likePost = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const { orgId, userId } = req.user;

    const post = await prisma.communityPost.findFirst({ where: { id, orgId, isActive: true } });
    if (!post) {
      res.status(404).json({ success: false, error: 'Post not found' });
      return;
    }

    const existing = await prisma.postReaction.findUnique({
      where: { postId_userId: { postId: id, userId } },
    });
    if (existing) {
      res.status(409).json({ success: false, error: 'Already liked' });
      return;
    }

    await prisma.$transaction([
      prisma.postReaction.create({ data: { postId: id, userId, type: 'LIKE' } }),
      prisma.communityPost.update({ where: { id }, data: { likesCount: { increment: 1 } } }),
    ]);

    res.json({ success: true, message: 'Post liked' });
  } catch (err) {
    next(err);
  }
};

export const unlikePost = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const { orgId, userId } = req.user;

    const post = await prisma.communityPost.findFirst({ where: { id, orgId, isActive: true } });
    if (!post) {
      res.status(404).json({ success: false, error: 'Post not found' });
      return;
    }

    const deleted = await prisma.postReaction.deleteMany({
      where: { postId: id, userId },
    });

    if (deleted.count > 0) {
      await prisma.communityPost.update({
        where: { id },
        data: { likesCount: { decrement: 1 } },
      });
    }

    res.json({ success: true, message: 'Post unliked' });
  } catch (err) {
    next(err);
  }
};

export const createComment = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const body = createCommentSchema.parse(req.body);
    const { orgId, userId } = req.user;

    const post = await prisma.communityPost.findFirst({ where: { id, orgId, isActive: true } });
    if (!post) {
      res.status(404).json({ success: false, error: 'Post not found' });
      return;
    }

    const [comment] = await prisma.$transaction([
      prisma.communityComment.create({
        data: { postId: id, authorId: userId, content: body.content },
        include: {
          author: { select: { id: true, firstName: true, lastName: true, photoUrl: true } },
        },
      }),
      prisma.communityPost.update({ where: { id }, data: { commentsCount: { increment: 1 } } }),
    ]);

    res.status(201).json({ success: true, data: comment });
  } catch (err) {
    next(err);
  }
};

export const listComments = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const query = listCommentsSchema.parse(req.query);
    const { orgId } = req.user;

    const post = await prisma.communityPost.findFirst({ where: { id, orgId, isActive: true } });
    if (!post) {
      res.status(404).json({ success: false, error: 'Post not found' });
      return;
    }

    const skip = (query.page - 1) * query.limit;
    const [comments, total] = await Promise.all([
      prisma.communityComment.findMany({
        where: { postId: id, isActive: true },
        include: {
          author: { select: { id: true, firstName: true, lastName: true, photoUrl: true } },
        },
        skip,
        take: query.limit,
        orderBy: { createdAt: 'asc' },
      }),
      prisma.communityComment.count({ where: { postId: id, isActive: true } }),
    ]);

    res.json({
      success: true,
      data: {
        data: comments,
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    });
  } catch (err) {
    next(err);
  }
};
