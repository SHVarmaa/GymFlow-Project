"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStats = exports.listPhotos = exports.createPhoto = exports.listLogs = exports.createLog = void 0;
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const createLogSchema = zod_1.z.object({
    memberId: zod_1.z.string().uuid().optional(),
    recordedAt: zod_1.z.string().datetime().optional(),
    weight: zod_1.z.number().positive().optional(),
    bodyFatPercent: zod_1.z.number().min(0).max(100).optional(),
    muscleMassKg: zod_1.z.number().positive().optional(),
    chest: zod_1.z.number().positive().optional(),
    waist: zod_1.z.number().positive().optional(),
    hips: zod_1.z.number().positive().optional(),
    arms: zod_1.z.number().positive().optional(),
    thighs: zod_1.z.number().positive().optional(),
    calves: zod_1.z.number().positive().optional(),
    shoulders: zod_1.z.number().positive().optional(),
    notes: zod_1.z.string().optional(),
});
const listLogsSchema = zod_1.z.object({
    memberId: zod_1.z.string().uuid().optional(),
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(30),
    from: zod_1.z.string().datetime().optional(),
    to: zod_1.z.string().datetime().optional(),
});
const createPhotoSchema = zod_1.z.object({
    memberId: zod_1.z.string().uuid().optional(),
    photoUrl: zod_1.z.string().url(),
    type: zod_1.z.enum(['FRONT', 'SIDE', 'BACK']),
    takenAt: zod_1.z.string().datetime().optional(),
    weightAtTime: zod_1.z.number().positive().optional(),
    notes: zod_1.z.string().optional(),
});
const listPhotosSchema = zod_1.z.object({
    memberId: zod_1.z.string().uuid().optional(),
    type: zod_1.z.enum(['FRONT', 'SIDE', 'BACK']).optional(),
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(20),
});
const statsSchema = zod_1.z.object({
    memberId: zod_1.z.string().uuid().optional(),
    days: zod_1.z.coerce.number().int().positive().max(365).default(90),
});
function resolveMemberId(bodyOrQuery, callerUserId, callerRole) {
    if (bodyOrQuery.memberId && ['TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'].includes(callerRole)) {
        return bodyOrQuery.memberId;
    }
    return callerUserId;
}
const createLog = async (req, res, next) => {
    try {
        const body = createLogSchema.parse(req.body);
        const { userId, orgId, role } = req.user;
        const memberId = resolveMemberId(body, userId, role);
        const member = await prisma_1.prisma.user.findFirst({ where: { id: memberId, orgId } });
        if (!member) {
            res.status(404).json({ success: false, error: 'Member not found' });
            return;
        }
        let bmi;
        if (body.weight && member.height) {
            const heightM = member.height / 100;
            bmi = parseFloat((body.weight / (heightM * heightM)).toFixed(2));
        }
        const log = await prisma_1.prisma.progressLog.create({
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
    }
    catch (err) {
        next(err);
    }
};
exports.createLog = createLog;
const listLogs = async (req, res, next) => {
    try {
        const query = listLogsSchema.parse(req.query);
        const { userId, orgId, role } = req.user;
        const memberId = resolveMemberId(query, userId, role);
        if (role === 'MEMBER' && memberId !== userId) {
            res.status(403).json({ success: false, error: 'Access denied' });
            return;
        }
        const member = await prisma_1.prisma.user.findFirst({ where: { id: memberId, orgId } });
        if (!member) {
            res.status(404).json({ success: false, error: 'Member not found' });
            return;
        }
        const where = { memberId };
        if (query.from || query.to) {
            where.recordedAt = {
                ...(query.from ? { gte: new Date(query.from) } : {}),
                ...(query.to ? { lte: new Date(query.to) } : {}),
            };
        }
        const skip = (query.page - 1) * query.limit;
        const [logs, total] = await Promise.all([
            prisma_1.prisma.progressLog.findMany({
                where,
                skip,
                take: query.limit,
                orderBy: { recordedAt: 'desc' },
            }),
            prisma_1.prisma.progressLog.count({ where }),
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
    }
    catch (err) {
        next(err);
    }
};
exports.listLogs = listLogs;
const createPhoto = async (req, res, next) => {
    try {
        const body = createPhotoSchema.parse(req.body);
        const { userId, orgId, role } = req.user;
        const memberId = resolveMemberId(body, userId, role);
        if (role === 'MEMBER' && memberId !== userId) {
            res.status(403).json({ success: false, error: 'Access denied' });
            return;
        }
        const member = await prisma_1.prisma.user.findFirst({ where: { id: memberId, orgId } });
        if (!member) {
            res.status(404).json({ success: false, error: 'Member not found' });
            return;
        }
        const photo = await prisma_1.prisma.transformationPhoto.create({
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
    }
    catch (err) {
        next(err);
    }
};
exports.createPhoto = createPhoto;
const listPhotos = async (req, res, next) => {
    try {
        const query = listPhotosSchema.parse(req.query);
        const { userId, orgId, role } = req.user;
        const memberId = resolveMemberId(query, userId, role);
        if (role === 'MEMBER' && memberId !== userId) {
            res.status(403).json({ success: false, error: 'Access denied' });
            return;
        }
        const member = await prisma_1.prisma.user.findFirst({ where: { id: memberId, orgId } });
        if (!member) {
            res.status(404).json({ success: false, error: 'Member not found' });
            return;
        }
        const where = { memberId };
        if (query.type)
            where.type = query.type;
        const skip = (query.page - 1) * query.limit;
        const [photos, total] = await Promise.all([
            prisma_1.prisma.transformationPhoto.findMany({
                where,
                skip,
                take: query.limit,
                orderBy: { takenAt: 'desc' },
            }),
            prisma_1.prisma.transformationPhoto.count({ where }),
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
    }
    catch (err) {
        next(err);
    }
};
exports.listPhotos = listPhotos;
const getStats = async (req, res, next) => {
    try {
        const query = statsSchema.parse(req.query);
        const { userId, orgId, role } = req.user;
        const memberId = resolveMemberId(query, userId, role);
        if (role === 'MEMBER' && memberId !== userId) {
            res.status(403).json({ success: false, error: 'Access denied' });
            return;
        }
        const member = await prisma_1.prisma.user.findFirst({ where: { id: memberId, orgId } });
        if (!member) {
            res.status(404).json({ success: false, error: 'Member not found' });
            return;
        }
        const since = new Date();
        since.setDate(since.getDate() - query.days);
        const logs = await prisma_1.prisma.progressLog.findMany({
            where: { memberId, recordedAt: { gte: since } },
            orderBy: { recordedAt: 'asc' },
            select: { recordedAt: true, weight: true, bmi: true, bodyFatPercent: true, muscleMassKg: true },
        });
        const weightTrend = logs
            .filter((l) => l.weight !== null)
            .map((l) => ({ date: l.recordedAt, value: l.weight }));
        const bmiTrend = logs
            .filter((l) => l.bmi !== null)
            .map((l) => ({ date: l.recordedAt, value: l.bmi }));
        const latest = logs[logs.length - 1];
        const earliest = logs[0];
        let weightChange = null;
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
    }
    catch (err) {
        next(err);
    }
};
exports.getStats = getStats;
//# sourceMappingURL=progress.controller.js.map