import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

const createLogSchema = z.object({
  memberId: z.string().uuid().optional(),
  recordedAt: z.string().datetime().optional(),
  weight: z.number().positive().optional(),
  bodyFatPercent: z.number().min(0).max(100).optional(),
  muscleMassKg: z.number().positive().optional(),
  chest: z.number().positive().optional(),
  waist: z.number().positive().optional(),
  hips: z.number().positive().optional(),
  arms: z.number().positive().optional(),
  thighs: z.number().positive().optional(),
  calves: z.number().positive().optional(),
  shoulders: z.number().positive().optional(),
  notes: z.string().optional(),
});

const listLogsSchema = z.object({
  memberId: z.string().uuid().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(30),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

const createPhotoSchema = z.object({
  memberId: z.string().uuid().optional(),
  photoUrl: z.string().url(),
  type: z.enum(['FRONT', 'SIDE', 'BACK']),
  takenAt: z.string().datetime().optional(),
  weightAtTime: z.number().positive().optional(),
  notes: z.string().optional(),
});

const listPhotosSchema = z.object({
  memberId: z.string().uuid().optional(),
  type: z.enum(['FRONT', 'SIDE', 'BACK']).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

const statsSchema = z.object({
  memberId: z.string().uuid().optional(),
  days: z.coerce.number().int().positive().max(365).default(90),
});

function resolveMemberId(
  bodyOrQuery: { memberId?: string },
  callerUserId: string,
  callerRole: string,
): string {
  if (bodyOrQuery.memberId && ['TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'].includes(callerRole)) {
    return bodyOrQuery.memberId;
  }
  return callerUserId;
}

export const createLog = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = createLogSchema.parse(req.body);
    const { userId, orgId, role } = req.user;

    const memberId = resolveMemberId(body, userId, role);

    const member = await prisma.user.findFirst({ where: { id: memberId, orgId } });
    if (!member) {
      res.status(404).json({ success: false, error: 'Member not found' });
      return;
    }

    let bmi: number | undefined;
    if (body.weight && member.height) {
      const heightM = member.height / 100;
      bmi = parseFloat((body.weight / (heightM * heightM)).toFixed(2));
    }

    const log = await prisma.progressLog.create({
      data: {
        memberId,
        recordedAt: body.recordedAt ? new Date(body.recordedAt) : new Date(),
        weight: body.weight,
        bodyFatPercent: body.bodyFatPercent,
        muscleMassKg: body.muscleMassKg,
        chest: body.chest,
        waist: body.waist,
        hips: body.hips,
        arms: body.arms,
        thighs: body.thighs,
        calves: body.calves,
        shoulders: body.shoulders,
        bmi,
        notes: body.notes,
        createdById: userId,
      },
    });

    res.status(201).json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
};

export const listLogs = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listLogsSchema.parse(req.query);
    const { userId, orgId, role } = req.user;

    const memberId = resolveMemberId(query, userId, role);

    if (role === 'MEMBER' && memberId !== userId) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    const member = await prisma.user.findFirst({ where: { id: memberId, orgId } });
    if (!member) {
      res.status(404).json({ success: false, error: 'Member not found' });
      return;
    }

    const where: Prisma.ProgressLogWhereInput = { memberId };
    if (query.from || query.to) {
      where.recordedAt = {
        ...(query.from ? { gte: new Date(query.from) } : {}),
        ...(query.to ? { lte: new Date(query.to) } : {}),
      };
    }

    const skip = (query.page - 1) * query.limit;
    const [logs, total] = await Promise.all([
      prisma.progressLog.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { recordedAt: 'desc' },
      }),
      prisma.progressLog.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        data: logs,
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

export const createPhoto = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = createPhotoSchema.parse(req.body);
    const { userId, orgId, role } = req.user;

    const memberId = resolveMemberId(body, userId, role);

    if (role === 'MEMBER' && memberId !== userId) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    const member = await prisma.user.findFirst({ where: { id: memberId, orgId } });
    if (!member) {
      res.status(404).json({ success: false, error: 'Member not found' });
      return;
    }

    const photo = await prisma.transformationPhoto.create({
      data: {
        memberId,
        photoUrl: body.photoUrl,
        type: body.type,
        takenAt: body.takenAt ? new Date(body.takenAt) : new Date(),
        weightAtTime: body.weightAtTime,
        notes: body.notes,
      },
    });

    res.status(201).json({ success: true, data: photo });
  } catch (err) {
    next(err);
  }
};

export const listPhotos = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listPhotosSchema.parse(req.query);
    const { userId, orgId, role } = req.user;

    const memberId = resolveMemberId(query, userId, role);

    if (role === 'MEMBER' && memberId !== userId) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    const member = await prisma.user.findFirst({ where: { id: memberId, orgId } });
    if (!member) {
      res.status(404).json({ success: false, error: 'Member not found' });
      return;
    }

    const where: Prisma.TransformationPhotoWhereInput = { memberId };
    if (query.type) where.type = query.type;

    const skip = (query.page - 1) * query.limit;
    const [photos, total] = await Promise.all([
      prisma.transformationPhoto.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { takenAt: 'desc' },
      }),
      prisma.transformationPhoto.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        data: photos,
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

export const getStats = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = statsSchema.parse(req.query);
    const { userId, orgId, role } = req.user;

    const memberId = resolveMemberId(query, userId, role);

    if (role === 'MEMBER' && memberId !== userId) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    const member = await prisma.user.findFirst({ where: { id: memberId, orgId } });
    if (!member) {
      res.status(404).json({ success: false, error: 'Member not found' });
      return;
    }

    const since = new Date();
    since.setDate(since.getDate() - query.days);

    const logs = await prisma.progressLog.findMany({
      where: { memberId, recordedAt: { gte: since } },
      orderBy: { recordedAt: 'asc' },
      select: { recordedAt: true, weight: true, bmi: true, bodyFatPercent: true, muscleMassKg: true },
    });

    const weightTrend = logs
      .filter((l) => l.weight !== null)
      .map((l) => ({ date: l.recordedAt, value: l.weight! }));

    const bmiTrend = logs
      .filter((l) => l.bmi !== null)
      .map((l) => ({ date: l.recordedAt, value: l.bmi! }));

    const latest = logs[logs.length - 1];
    const earliest = logs[0];

    let weightChange: number | null = null;
    if (latest?.weight && earliest?.weight) {
      weightChange = parseFloat((latest.weight - earliest.weight).toFixed(2));
    }

    res.json({
      success: true,
      data: {
        weightTrend,
        bmiTrend,
        summary: {
          currentWeight: latest?.weight ?? null,
          currentBmi: latest?.bmi ?? null,
          currentBodyFat: latest?.bodyFatPercent ?? null,
          currentMuscleMass: latest?.muscleMassKg ?? null,
          weightChange,
          totalLogs: logs.length,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
