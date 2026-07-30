"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listComments = exports.createComment = exports.unlikePost = exports.likePost = exports.deletePost = exports.createPost = exports.listPosts = void 0;
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const createPostSchema = zod_1.z.object({
    content: zod_1.z.string().min(1).max(2000),
    mediaUrls: zod_1.z.array(zod_1.z.string().url()).default([]),
    branchId: zod_1.z.string().uuid().optional(),
});
const listPostsSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(50).default(20),
    branchId: zod_1.z.string().uuid().optional(),
});
const createCommentSchema = zod_1.z.object({
    content: zod_1.z.string().min(1).max(1000),
});
const listCommentsSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(30),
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
};
const listPosts = async (req, res, next) => {
    try {
        const query = listPostsSchema.parse(req.query);
        const { orgId, userId } = req.user;
        const where = { orgId, isActive: true };
        if (query.branchId) {
            where.OR = [{ branchId: query.branchId }, { branchId: null }];
        }
        const skip = (query.page - 1) * query.limit;
        const [posts, total] = await Promise.all([
            prisma_1.prisma.communityPost.findMany({
                where,
                select: postSelect,
                skip,
                take: query.limit,
                orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
            }),
            prisma_1.prisma.communityPost.count({ where }),
        ]);
        const postIds = posts.map((p) => p.id);
        const userReactions = await prisma_1.prisma.postReaction.findMany({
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
    }
    catch (err) {
        next(err);
    }
};
exports.listPosts = listPosts;
const createPost = async (req, res, next) => {
    try {
        const body = createPostSchema.parse(req.body);
        const { orgId, userId } = req.user;
        const post = await prisma_1.prisma.communityPost.create({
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
    }
    catch (err) {
        next(err);
    }
};
exports.createPost = createPost;
const deletePost = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const { orgId, userId, role } = req.user;
        const post = await prisma_1.prisma.communityPost.findFirst({ where: { id, orgId, isActive: true } });
        if (!post) {
            res.status(404).json({ success: false, error: 'Post not found' });
            return;
        }
        const canDelete = post.authorId === userId ||
            ['ORG_ADMIN', 'SUPER_ADMIN', 'BRANCH_OWNER'].includes(role);
        if (!canDelete) {
            res.status(403).json({ success: false, error: 'Access denied' });
            return;
        }
        await prisma_1.prisma.communityPost.update({ where: { id }, data: { isActive: false } });
        res.json({ success: true, message: 'Post deleted' });
    }
    catch (err) {
        next(err);
    }
};
exports.deletePost = deletePost;
const likePost = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const { orgId, userId } = req.user;
        const post = await prisma_1.prisma.communityPost.findFirst({ where: { id, orgId, isActive: true } });
        if (!post) {
            res.status(404).json({ success: false, error: 'Post not found' });
            return;
        }
        const existing = await prisma_1.prisma.postReaction.findUnique({
            where: { postId_userId: { postId: id, userId } },
        });
        if (existing) {
            res.status(409).json({ success: false, error: 'Already liked' });
            return;
        }
        await prisma_1.prisma.$transaction([
            prisma_1.prisma.postReaction.create({ data: { postId: id, userId, type: 'LIKE' } }),
            prisma_1.prisma.communityPost.update({ where: { id }, data: { likesCount: { increment: 1 } } }),
        ]);
        res.json({ success: true, message: 'Post liked' });
    }
    catch (err) {
        next(err);
    }
};
exports.likePost = likePost;
const unlikePost = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const { orgId, userId } = req.user;
        const post = await prisma_1.prisma.communityPost.findFirst({ where: { id, orgId, isActive: true } });
        if (!post) {
            res.status(404).json({ success: false, error: 'Post not found' });
            return;
        }
        const deleted = await prisma_1.prisma.postReaction.deleteMany({
            where: { postId: id, userId },
        });
        if (deleted.count > 0) {
            await prisma_1.prisma.communityPost.update({
                where: { id },
                data: { likesCount: { decrement: 1 } },
            });
        }
        res.json({ success: true, message: 'Post unliked' });
    }
    catch (err) {
        next(err);
    }
};
exports.unlikePost = unlikePost;
const createComment = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const body = createCommentSchema.parse(req.body);
        const { orgId, userId } = req.user;
        const post = await prisma_1.prisma.communityPost.findFirst({ where: { id, orgId, isActive: true } });
        if (!post) {
            res.status(404).json({ success: false, error: 'Post not found' });
            return;
        }
        const [comment] = await prisma_1.prisma.$transaction([
            prisma_1.prisma.communityComment.create({
                data: { postId: id, authorId: userId, content: body.content },
                include: {
                    author: { select: { id: true, firstName: true, lastName: true, photoUrl: true } },
                },
            }),
            prisma_1.prisma.communityPost.update({ where: { id }, data: { commentsCount: { increment: 1 } } }),
        ]);
        res.status(201).json({ success: true, data: comment });
    }
    catch (err) {
        next(err);
    }
};
exports.createComment = createComment;
const listComments = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const query = listCommentsSchema.parse(req.query);
        const { orgId } = req.user;
        const post = await prisma_1.prisma.communityPost.findFirst({ where: { id, orgId, isActive: true } });
        if (!post) {
            res.status(404).json({ success: false, error: 'Post not found' });
            return;
        }
        const skip = (query.page - 1) * query.limit;
        const [comments, total] = await Promise.all([
            prisma_1.prisma.communityComment.findMany({
                where: { postId: id, isActive: true },
                include: {
                    author: { select: { id: true, firstName: true, lastName: true, photoUrl: true } },
                },
                skip,
                take: query.limit,
                orderBy: { createdAt: 'asc' },
            }),
            prisma_1.prisma.communityComment.count({ where: { postId: id, isActive: true } }),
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
    }
    catch (err) {
        next(err);
    }
};
exports.listComments = listComments;
//# sourceMappingURL=community.controller.js.map