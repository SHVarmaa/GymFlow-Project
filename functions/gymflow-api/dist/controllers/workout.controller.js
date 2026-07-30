"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createExercise = exports.listExercises = exports.listSessions = exports.completeSession = exports.startSession = exports.deleteTemplate = exports.updateTemplate = exports.createTemplate = exports.listTemplates = void 0;
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const workoutSetSchema = zod_1.z.object({
    reps: zod_1.z.number().int().positive().optional(),
    weight: zod_1.z.number().nonnegative().optional(),
    duration: zod_1.z.number().positive().optional(),
    restSeconds: zod_1.z.number().nonnegative().optional(),
    notes: zod_1.z.string().optional(),
});
const templateExerciseSchema = zod_1.z.object({
    exerciseId: zod_1.z.string().uuid(),
    order: zod_1.z.number().int().nonnegative(),
    sets: zod_1.z.array(workoutSetSchema).min(1),
    notes: zod_1.z.string().optional(),
});
const createTemplateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(100),
    description: zod_1.z.string().optional(),
    durationMinutes: zod_1.z.number().int().positive(),
    tags: zod_1.z.array(zod_1.z.string()).default([]),
    isPublic: zod_1.z.boolean().default(false),
    exercises: zod_1.z.array(templateExerciseSchema).default([]),
});
const updateTemplateSchema = createTemplateSchema.partial();
const listTemplatesSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(20),
    search: zod_1.z.string().optional(),
    isPublic: zod_1.z
        .string()
        .optional()
        .transform((v) => (v === undefined ? undefined : v === 'true')),
});
const startSessionSchema = zod_1.z.object({
    branchId: zod_1.z.string().uuid(),
    templateId: zod_1.z.string().uuid().optional(),
    trainerId: zod_1.z.string().uuid().optional(),
    memberId: zod_1.z.string().uuid().optional(),
    notes: zod_1.z.string().optional(),
});
const completeSessionSchema = zod_1.z.object({
    durationMinutes: zod_1.z.number().int().positive().optional(),
    caloriesBurned: zod_1.z.number().int().nonnegative().optional(),
    rating: zod_1.z.number().int().min(1).max(5).optional(),
    notes: zod_1.z.string().optional(),
    exercises: zod_1.z
        .array(zod_1.z.object({
        exerciseId: zod_1.z.string().uuid(),
        order: zod_1.z.number().int().nonnegative(),
        sets: zod_1.z.array(workoutSetSchema).min(1),
        notes: zod_1.z.string().optional(),
    }))
        .optional(),
});
const listSessionsSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(20),
    memberId: zod_1.z.string().uuid().optional(),
    branchId: zod_1.z.string().uuid().optional(),
    from: zod_1.z.string().datetime().optional(),
    to: zod_1.z.string().datetime().optional(),
});
const listExercisesSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(50),
    muscleGroup: zod_1.z
        .enum(['CHEST', 'BACK', 'SHOULDERS', 'ARMS', 'CORE', 'LEGS', 'GLUTES', 'FULL_BODY', 'CARDIO'])
        .optional(),
    search: zod_1.z.string().optional(),
    includeCustom: zod_1.z
        .string()
        .optional()
        .transform((v) => v !== 'false'),
});
const createExerciseSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(100),
    description: zod_1.z.string().optional(),
    muscleGroup: zod_1.z.enum([
        'CHEST',
        'BACK',
        'SHOULDERS',
        'ARMS',
        'CORE',
        'LEGS',
        'GLUTES',
        'FULL_BODY',
        'CARDIO',
    ]),
    equipment: zod_1.z.string().optional(),
    instructions: zod_1.z.string().optional(),
    videoUrl: zod_1.z.string().url().optional(),
    imageUrl: zod_1.z.string().url().optional(),
});
const templateSelect = {
    id: true,
    name: true,
    description: true,
    durationMinutes: true,
    tags: true,
    isPublic: true,
    isActive: true,
    orgId: true,
    trainerId: true,
    createdAt: true,
    updatedAt: true,
    exercises: {
        select: {
            id: true,
            order: true,
            sets: true,
            notes: true,
            exercise: {
                select: {
                    id: true,
                    name: true,
                    muscleGroup: true,
                    equipment: true,
                    imageUrl: true,
                },
            },
        },
        orderBy: { order: 'asc' },
    },
};
const listTemplates = async (req, res, next) => {
    try {
        const query = listTemplatesSchema.parse(req.query);
        const { orgId, userId, role } = req.user;
        const where = { orgId, isActive: true };
        if (role === 'TRAINER') {
            where.OR = [{ isPublic: true }, { trainerId: userId }];
        }
        else if (role === 'MEMBER') {
            where.isPublic = true;
        }
        if (query.isPublic !== undefined)
            where.isPublic = query.isPublic;
        if (query.search) {
            where.name = { contains: query.search, mode: 'insensitive' };
        }
        const skip = (query.page - 1) * query.limit;
        const [templates, total] = await Promise.all([
            prisma_1.prisma.workoutTemplate.findMany({
                where,
                select: templateSelect,
                skip,
                take: query.limit,
                orderBy: { createdAt: 'desc' },
            }),
            prisma_1.prisma.workoutTemplate.count({ where }),
        ]);
        res.json({
            success: true,
            data: {
                data: templates,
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
exports.listTemplates = listTemplates;
const createTemplate = async (req, res, next) => {
    try {
        const body = createTemplateSchema.parse(req.body);
        const { orgId, userId } = req.user;
        const template = await prisma_1.prisma.workoutTemplate.create({
            data: {
                orgId,
                trainerId: userId,
                name: body.name,
                description: body.description,
                durationMinutes: body.durationMinutes,
                tags: body.tags,
                isPublic: body.isPublic,
                exercises: {
                    create: body.exercises.map((ex) => ({
                        exerciseId: ex.exerciseId,
                        order: ex.order,
                        sets: ex.sets,
                        notes: ex.notes,
                    })),
                },
            },
            select: templateSelect,
        });
        res.status(201).json({ success: true, data: template });
    }
    catch (err) {
        next(err);
    }
};
exports.createTemplate = createTemplate;
const updateTemplate = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const body = updateTemplateSchema.parse(req.body);
        const { orgId, userId, role } = req.user;
        const existing = await prisma_1.prisma.workoutTemplate.findFirst({ where: { id, orgId } });
        if (!existing) {
            res.status(404).json({ success: false, error: 'Template not found' });
            return;
        }
        if (role === 'TRAINER' && existing.trainerId !== userId) {
            res.status(403).json({ success: false, error: 'You can only edit your own templates' });
            return;
        }
        const template = await prisma_1.prisma.$transaction(async (tx) => {
            if (body.exercises !== undefined) {
                await tx.workoutTemplateExercise.deleteMany({ where: { templateId: id } });
            }
            return tx.workoutTemplate.update({
                where: { id },
                data: {
                    name: body.name,
                    description: body.description,
                    durationMinutes: body.durationMinutes,
                    tags: body.tags,
                    isPublic: body.isPublic,
                    ...(body.exercises !== undefined && {
                        exercises: {
                            create: body.exercises.map((ex) => ({
                                exerciseId: ex.exerciseId,
                                order: ex.order,
                                sets: ex.sets,
                                notes: ex.notes,
                            })),
                        },
                    }),
                },
                select: templateSelect,
            });
        });
        res.json({ success: true, data: template });
    }
    catch (err) {
        next(err);
    }
};
exports.updateTemplate = updateTemplate;
const deleteTemplate = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const { orgId, userId, role } = req.user;
        const existing = await prisma_1.prisma.workoutTemplate.findFirst({ where: { id, orgId } });
        if (!existing) {
            res.status(404).json({ success: false, error: 'Template not found' });
            return;
        }
        if (role === 'TRAINER' && existing.trainerId !== userId) {
            res.status(403).json({ success: false, error: 'You can only delete your own templates' });
            return;
        }
        await prisma_1.prisma.workoutTemplate.update({ where: { id }, data: { isActive: false } });
        res.json({ success: true, message: 'Template deleted' });
    }
    catch (err) {
        next(err);
    }
};
exports.deleteTemplate = deleteTemplate;
const startSession = async (req, res, next) => {
    try {
        const body = startSessionSchema.parse(req.body);
        const { userId, orgId, role } = req.user;
        const memberId = body.memberId && ['TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'].includes(role)
            ? body.memberId
            : userId;
        const branch = await prisma_1.prisma.branch.findFirst({ where: { id: body.branchId, orgId } });
        if (!branch) {
            res.status(404).json({ success: false, error: 'Branch not found' });
            return;
        }
        let templateExercises = [];
        if (body.templateId) {
            const template = await prisma_1.prisma.workoutTemplate.findFirst({
                where: { id: body.templateId, orgId, isActive: true },
                include: { exercises: true },
            });
            if (!template) {
                res.status(404).json({ success: false, error: 'Template not found' });
                return;
            }
            templateExercises = template.exercises.map((ex) => ({
                exerciseId: ex.exerciseId,
                order: ex.order,
                sets: ex.sets,
                notes: ex.notes,
            }));
        }
        const session = await prisma_1.prisma.workoutSession.create({
            data: {
                memberId,
                branchId: body.branchId,
                templateId: body.templateId,
                trainerId: body.trainerId,
                notes: body.notes,
                exercises: templateExercises.length > 0 ? { create: templateExercises } : undefined,
            },
            include: {
                exercises: {
                    include: { exercise: { select: { id: true, name: true, muscleGroup: true } } },
                    orderBy: { order: 'asc' },
                },
                template: { select: { id: true, name: true } },
            },
        });
        res.status(201).json({ success: true, data: session });
    }
    catch (err) {
        next(err);
    }
};
exports.startSession = startSession;
const completeSession = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const body = completeSessionSchema.parse(req.body);
        const { userId, orgId, role } = req.user;
        const session = await prisma_1.prisma.workoutSession.findFirst({
            where: { id },
            include: { member: { select: { orgId: true } } },
        });
        if (!session || session.member.orgId !== orgId) {
            res.status(404).json({ success: false, error: 'Session not found' });
            return;
        }
        if (role === 'MEMBER' && session.memberId !== userId) {
            res.status(403).json({ success: false, error: 'Access denied' });
            return;
        }
        if (session.completedAt) {
            res.status(400).json({ success: false, error: 'Session already completed' });
            return;
        }
        const updated = await prisma_1.prisma.$transaction(async (tx) => {
            if (body.exercises && body.exercises.length > 0) {
                await tx.workoutSessionExercise.deleteMany({ where: { sessionId: id } });
                await tx.workoutSessionExercise.createMany({
                    data: body.exercises.map((ex) => ({
                        sessionId: id,
                        exerciseId: ex.exerciseId,
                        order: ex.order,
                        sets: ex.sets,
                        notes: ex.notes ?? null,
                    })),
                });
            }
            return tx.workoutSession.update({
                where: { id },
                data: {
                    completedAt: new Date(),
                    durationMinutes: body.durationMinutes,
                    caloriesBurned: body.caloriesBurned,
                    rating: body.rating,
                    notes: body.notes,
                },
                include: {
                    exercises: {
                        include: { exercise: { select: { id: true, name: true, muscleGroup: true } } },
                        orderBy: { order: 'asc' },
                    },
                },
            });
        });
        res.json({ success: true, data: updated });
    }
    catch (err) {
        next(err);
    }
};
exports.completeSession = completeSession;
const listSessions = async (req, res, next) => {
    try {
        const query = listSessionsSchema.parse(req.query);
        const { userId, orgId, role } = req.user;
        const where = {
            member: { orgId },
        };
        if (role === 'MEMBER') {
            where.memberId = userId;
        }
        else if (query.memberId) {
            where.memberId = query.memberId;
        }
        if (query.branchId)
            where.branchId = query.branchId;
        if (query.from || query.to) {
            where.startedAt = {
                ...(query.from ? { gte: new Date(query.from) } : {}),
                ...(query.to ? { lte: new Date(query.to) } : {}),
            };
        }
        const skip = (query.page - 1) * query.limit;
        const [sessions, total] = await Promise.all([
            prisma_1.prisma.workoutSession.findMany({
                where,
                include: {
                    template: { select: { id: true, name: true } },
                    exercises: {
                        include: { exercise: { select: { id: true, name: true, muscleGroup: true } } },
                        orderBy: { order: 'asc' },
                    },
                },
                skip,
                take: query.limit,
                orderBy: { startedAt: 'desc' },
            }),
            prisma_1.prisma.workoutSession.count({ where }),
        ]);
        res.json({
            success: true,
            data: {
                data: sessions,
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
exports.listSessions = listSessions;
const listExercises = async (req, res, next) => {
    try {
        const query = listExercisesSchema.parse(req.query);
        const { orgId } = req.user;
        const where = {
            OR: [{ isCustom: false }, { isCustom: true, orgId }],
        };
        if (query.muscleGroup)
            where.muscleGroup = query.muscleGroup;
        if (query.search)
            where.name = { contains: query.search, mode: 'insensitive' };
        if (!query.includeCustom)
            where.isCustom = false;
        const skip = (query.page - 1) * query.limit;
        const [exercises, total] = await Promise.all([
            prisma_1.prisma.exercise.findMany({
                where,
                skip,
                take: query.limit,
                orderBy: [{ isCustom: 'asc' }, { name: 'asc' }],
            }),
            prisma_1.prisma.exercise.count({ where }),
        ]);
        res.json({
            success: true,
            data: {
                data: exercises,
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
exports.listExercises = listExercises;
const createExercise = async (req, res, next) => {
    try {
        const body = createExerciseSchema.parse(req.body);
        const { orgId } = req.user;
        const exercise = await prisma_1.prisma.exercise.create({
            data: {
                ...body,
                isCustom: true,
                orgId,
            },
        });
        res.status(201).json({ success: true, data: exercise });
    }
    catch (err) {
        next(err);
    }
};
exports.createExercise = createExercise;
//# sourceMappingURL=workout.controller.js.map