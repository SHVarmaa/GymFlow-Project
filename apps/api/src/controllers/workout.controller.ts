import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

const workoutSetSchema = z.object({
  reps: z.number().int().positive().optional(),
  weight: z.number().nonnegative().optional(),
  duration: z.number().positive().optional(),
  restSeconds: z.number().nonnegative().optional(),
  notes: z.string().optional(),
});

const templateExerciseSchema = z.object({
  exerciseId: z.string().uuid(),
  order: z.number().int().nonnegative(),
  sets: z.array(workoutSetSchema).min(1),
  notes: z.string().optional(),
});

const createTemplateSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  durationMinutes: z.number().int().positive(),
  tags: z.array(z.string()).default([]),
  isPublic: z.boolean().default(false),
  exercises: z.array(templateExerciseSchema).default([]),
});

const updateTemplateSchema = createTemplateSchema.partial();

const listTemplatesSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  isPublic: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
});

const startSessionSchema = z.object({
  branchId: z.string().uuid(),
  templateId: z.string().uuid().optional(),
  trainerId: z.string().uuid().optional(),
  memberId: z.string().uuid().optional(),
  notes: z.string().optional(),
});

const completeSessionSchema = z.object({
  durationMinutes: z.number().int().positive().optional(),
  caloriesBurned: z.number().int().nonnegative().optional(),
  rating: z.number().int().min(1).max(5).optional(),
  notes: z.string().optional(),
  exercises: z
    .array(
      z.object({
        exerciseId: z.string().uuid(),
        order: z.number().int().nonnegative(),
        sets: z.array(workoutSetSchema).min(1),
        notes: z.string().optional(),
      }),
    )
    .optional(),
});

const listSessionsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  memberId: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

const listExercisesSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
  muscleGroup: z
    .enum(['CHEST', 'BACK', 'SHOULDERS', 'ARMS', 'CORE', 'LEGS', 'GLUTES', 'FULL_BODY', 'CARDIO'])
    .optional(),
  search: z.string().optional(),
  includeCustom: z
    .string()
    .optional()
    .transform((v) => v !== 'false'),
});

const createExerciseSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  muscleGroup: z.enum([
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
  equipment: z.string().optional(),
  instructions: z.string().optional(),
  videoUrl: z.string().url().optional(),
  imageUrl: z.string().url().optional(),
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
    orderBy: { order: 'asc' as const },
  },
} satisfies Prisma.WorkoutTemplateSelect;

export const listTemplates = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listTemplatesSchema.parse(req.query);
    const { orgId, userId, role } = req.user;

    const where: Prisma.WorkoutTemplateWhereInput = { orgId, isActive: true };

    if (role === 'TRAINER') {
      where.OR = [{ isPublic: true }, { trainerId: userId }];
    } else if (role === 'MEMBER') {
      where.isPublic = true;
    }

    if (query.isPublic !== undefined) where.isPublic = query.isPublic;
    if (query.search) {
      where.name = { contains: query.search, mode: 'insensitive' };
    }

    const skip = (query.page - 1) * query.limit;
    const [templates, total] = await Promise.all([
      prisma.workoutTemplate.findMany({
        where,
        select: templateSelect,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.workoutTemplate.count({ where }),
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
  } catch (err) {
    next(err);
  }
};

export const createTemplate = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = createTemplateSchema.parse(req.body);
    const { orgId, userId } = req.user;

    const template = await prisma.workoutTemplate.create({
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
  } catch (err) {
    next(err);
  }
};

export const updateTemplate = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const body = updateTemplateSchema.parse(req.body);
    const { orgId, userId, role } = req.user;

    const existing = await prisma.workoutTemplate.findFirst({ where: { id, orgId } });
    if (!existing) {
      res.status(404).json({ success: false, error: 'Template not found' });
      return;
    }

    if (role === 'TRAINER' && existing.trainerId !== userId) {
      res.status(403).json({ success: false, error: 'You can only edit your own templates' });
      return;
    }

    const template = await prisma.$transaction(async (tx) => {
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
  } catch (err) {
    next(err);
  }
};

export const deleteTemplate = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const { orgId, userId, role } = req.user;

    const existing = await prisma.workoutTemplate.findFirst({ where: { id, orgId } });
    if (!existing) {
      res.status(404).json({ success: false, error: 'Template not found' });
      return;
    }

    if (role === 'TRAINER' && existing.trainerId !== userId) {
      res.status(403).json({ success: false, error: 'You can only delete your own templates' });
      return;
    }

    await prisma.workoutTemplate.update({ where: { id }, data: { isActive: false } });
    res.json({ success: true, message: 'Template deleted' });
  } catch (err) {
    next(err);
  }
};

export const startSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = startSessionSchema.parse(req.body);
    const { userId, orgId, role } = req.user;

    const memberId =
      body.memberId && ['TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'].includes(role)
        ? body.memberId
        : userId;

    const branch = await prisma.branch.findFirst({ where: { id: body.branchId, orgId } });
    if (!branch) {
      res.status(404).json({ success: false, error: 'Branch not found' });
      return;
    }

    let templateExercises: Array<{
      exerciseId: string;
      order: number;
      sets: Prisma.InputJsonValue;
      notes: string | null;
    }> = [];

    if (body.templateId) {
      const template = await prisma.workoutTemplate.findFirst({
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
        sets: ex.sets as unknown as Prisma.InputJsonValue,
        notes: ex.notes,
      }));
    }

    const session = await prisma.workoutSession.create({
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
  } catch (err) {
    next(err);
  }
};

export const completeSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const body = completeSessionSchema.parse(req.body);
    const { userId, orgId, role } = req.user;

    const session = await prisma.workoutSession.findFirst({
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

    const updated = await prisma.$transaction(async (tx) => {
      if (body.exercises && body.exercises.length > 0) {
        await tx.workoutSessionExercise.deleteMany({ where: { sessionId: id } });
        await tx.workoutSessionExercise.createMany({
          data: body.exercises.map((ex) => ({
            sessionId: id,
            exerciseId: ex.exerciseId,
            order: ex.order,
            sets: ex.sets as unknown as Prisma.InputJsonValue,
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
  } catch (err) {
    next(err);
  }
};

export const listSessions = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listSessionsSchema.parse(req.query);
    const { userId, orgId, role } = req.user;

    const where: Prisma.WorkoutSessionWhereInput = {
      member: { orgId },
    };

    if (role === 'MEMBER') {
      where.memberId = userId;
    } else if (query.memberId) {
      where.memberId = query.memberId;
    }

    if (query.branchId) where.branchId = query.branchId;
    if (query.from || query.to) {
      where.startedAt = {
        ...(query.from ? { gte: new Date(query.from) } : {}),
        ...(query.to ? { lte: new Date(query.to) } : {}),
      };
    }

    const skip = (query.page - 1) * query.limit;
    const [sessions, total] = await Promise.all([
      prisma.workoutSession.findMany({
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
      prisma.workoutSession.count({ where }),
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
  } catch (err) {
    next(err);
  }
};

export const listExercises = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listExercisesSchema.parse(req.query);
    const { orgId } = req.user;

    const where: Prisma.ExerciseWhereInput = {
      OR: [{ isCustom: false }, { isCustom: true, orgId }],
    };

    if (query.muscleGroup) where.muscleGroup = query.muscleGroup;
    if (query.search) where.name = { contains: query.search, mode: 'insensitive' };
    if (!query.includeCustom) where.isCustom = false;

    const skip = (query.page - 1) * query.limit;
    const [exercises, total] = await Promise.all([
      prisma.exercise.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: [{ isCustom: 'asc' }, { name: 'asc' }],
      }),
      prisma.exercise.count({ where }),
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
  } catch (err) {
    next(err);
  }
};

export const createExercise = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = createExerciseSchema.parse(req.body);
    const { orgId } = req.user;

    const exercise = await prisma.exercise.create({
      data: {
        ...body,
        isCustom: true,
        orgId,
      },
    });

    res.status(201).json({ success: true, data: exercise });
  } catch (err) {
    next(err);
  }
};
