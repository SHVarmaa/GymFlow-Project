"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStats = exports.getMemberHistory = exports.getToday = exports.checkOut = exports.checkIn = void 0;
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const checkInSchema = zod_1.z.object({
    memberId: zod_1.z.string().uuid().optional(),
    branchId: zod_1.z.string().uuid(),
    method: zod_1.z.enum(['MANUAL', 'QR', 'BIOMETRIC']).default('MANUAL'),
    notes: zod_1.z.string().optional(),
});
const checkOutSchema = zod_1.z.object({
    memberId: zod_1.z.string().uuid().optional(),
    branchId: zod_1.z.string().uuid(),
    method: zod_1.z.enum(['MANUAL', 'QR', 'BIOMETRIC']).default('MANUAL'),
    notes: zod_1.z.string().optional(),
});
const todaySchema = zod_1.z.object({
    branchId: zod_1.z.string().uuid(),
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(200).default(50),
});
const memberHistorySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(30),
    from: zod_1.z.string().datetime().optional(),
    to: zod_1.z.string().datetime().optional(),
});
const statsSchema = zod_1.z.object({
    branchId: zod_1.z.string().uuid(),
});
const attendanceSelect = {
    id: true,
    memberId: true,
    branchId: true,
    type: true,
    method: true,
    notes: true,
    timestamp: true,
    createdById: true,
    member: { select: { id: true, firstName: true, lastName: true, photoUrl: true } },
};
const checkIn = async (req, res, next) => {
    try {
        const body = checkInSchema.parse(req.body);
        const { userId, orgId, role } = req.user;
        const memberId = body.memberId && ['TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'].includes(role)
            ? body.memberId
            : userId;
        const branch = await prisma_1.prisma.branch.findFirst({ where: { id: body.branchId, orgId } });
        if (!branch) {
            res.status(404).json({ success: false, error: 'Branch not found' });
            return;
        }
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
        const existingCheckIn = await prisma_1.prisma.attendanceLog.findFirst({
            where: {
                memberId,
                branchId: body.branchId,
                type: 'CHECK_IN',
                timestamp: { gte: todayStart, lte: todayEnd },
            },
            orderBy: { timestamp: 'desc' },
        });
        if (existingCheckIn) {
            const existingCheckOut = await prisma_1.prisma.attendanceLog.findFirst({
                where: {
                    memberId,
                    branchId: body.branchId,
                    type: 'CHECK_OUT',
                    timestamp: { gte: existingCheckIn.timestamp },
                },
            });
            if (!existingCheckOut) {
                res.status(409).json({ success: false, error: 'Member already checked in without checking out' });
                return;
            }
        }
        const log = await prisma_1.prisma.attendanceLog.create({
            data: {
                memberId,
                branchId: body.branchId,
                type: 'CHECK_IN',
                method: body.method,
                notes: body.notes,
                createdById: userId,
            },
            select: attendanceSelect,
        });
        res.status(201).json({ success: true, data: log, message: 'Checked in successfully' });
    }
    catch (err) {
        next(err);
    }
};
exports.checkIn = checkIn;
const checkOut = async (req, res, next) => {
    try {
        const body = checkOutSchema.parse(req.body);
        const { userId, orgId, role } = req.user;
        const memberId = body.memberId && ['TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'].includes(role)
            ? body.memberId
            : userId;
        const branch = await prisma_1.prisma.branch.findFirst({ where: { id: body.branchId, orgId } });
        if (!branch) {
            res.status(404).json({ success: false, error: 'Branch not found' });
            return;
        }
        const lastCheckIn = await prisma_1.prisma.attendanceLog.findFirst({
            where: { memberId, branchId: body.branchId, type: 'CHECK_IN' },
            orderBy: { timestamp: 'desc' },
        });
        if (!lastCheckIn) {
            res.status(400).json({ success: false, error: 'No active check-in found for this member' });
            return;
        }
        const checkOutAfter = await prisma_1.prisma.attendanceLog.findFirst({
            where: {
                memberId,
                branchId: body.branchId,
                type: 'CHECK_OUT',
                timestamp: { gte: lastCheckIn.timestamp },
            },
        });
        if (checkOutAfter) {
            res.status(409).json({ success: false, error: 'Member is already checked out' });
            return;
        }
        const log = await prisma_1.prisma.attendanceLog.create({
            data: {
                memberId,
                branchId: body.branchId,
                type: 'CHECK_OUT',
                method: body.method,
                notes: body.notes,
                createdById: userId,
            },
            select: attendanceSelect,
        });
        res.status(201).json({ success: true, data: log, message: 'Checked out successfully' });
    }
    catch (err) {
        next(err);
    }
};
exports.checkOut = checkOut;
const getToday = async (req, res, next) => {
    try {
        const query = todaySchema.parse(req.query);
        const { orgId } = req.user;
        const branch = await prisma_1.prisma.branch.findFirst({ where: { id: query.branchId, orgId } });
        if (!branch) {
            res.status(404).json({ success: false, error: 'Branch not found' });
            return;
        }
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
        const skip = (query.page - 1) * query.limit;
        const [logs, total] = await Promise.all([
            prisma_1.prisma.attendanceLog.findMany({
                where: { branchId: query.branchId, timestamp: { gte: todayStart, lte: todayEnd } },
                select: attendanceSelect,
                orderBy: { timestamp: 'desc' },
                skip,
                take: query.limit,
            }),
            prisma_1.prisma.attendanceLog.count({
                where: { branchId: query.branchId, timestamp: { gte: todayStart, lte: todayEnd } },
            }),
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
exports.getToday = getToday;
const getMemberHistory = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const query = memberHistorySchema.parse(req.query);
        const { userId, orgId, role } = req.user;
        if (role === 'MEMBER' && id !== userId) {
            res.status(403).json({ success: false, error: 'Access denied' });
            return;
        }
        const member = await prisma_1.prisma.user.findFirst({ where: { id, orgId } });
        if (!member) {
            res.status(404).json({ success: false, error: 'Member not found' });
            return;
        }
        const where = { memberId: id };
        if (query.from || query.to) {
            where.timestamp = {
                ...(query.from ? { gte: new Date(query.from) } : {}),
                ...(query.to ? { lte: new Date(query.to) } : {}),
            };
        }
        const skip = (query.page - 1) * query.limit;
        const [logs, total] = await Promise.all([
            prisma_1.prisma.attendanceLog.findMany({
                where,
                select: attendanceSelect,
                orderBy: { timestamp: 'desc' },
                skip,
                take: query.limit,
            }),
            prisma_1.prisma.attendanceLog.count({ where }),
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
exports.getMemberHistory = getMemberHistory;
const getStats = async (req, res, next) => {
    try {
        const query = statsSchema.parse(req.query);
        const { orgId } = req.user;
        const branch = await prisma_1.prisma.branch.findFirst({ where: { id: query.branchId, orgId } });
        if (!branch) {
            res.status(404).json({ success: false, error: 'Branch not found' });
            return;
        }
        const now = new Date();
        const todayStart = new Date(now);
        todayStart.setHours(0, 0, 0, 0);
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - 6);
        weekStart.setHours(0, 0, 0, 0);
        const monthStart = new Date(now);
        monthStart.setDate(now.getDate() - 29);
        monthStart.setHours(0, 0, 0, 0);
        const [todayCount, weekCount, monthCount, uniqueTodayMembers, uniqueWeekMembers] = await Promise.all([
            prisma_1.prisma.attendanceLog.count({
                where: { branchId: query.branchId, type: 'CHECK_IN', timestamp: { gte: todayStart } },
            }),
            prisma_1.prisma.attendanceLog.count({
                where: { branchId: query.branchId, type: 'CHECK_IN', timestamp: { gte: weekStart } },
            }),
            prisma_1.prisma.attendanceLog.count({
                where: { branchId: query.branchId, type: 'CHECK_IN', timestamp: { gte: monthStart } },
            }),
            prisma_1.prisma.attendanceLog.groupBy({
                by: ['memberId'],
                where: { branchId: query.branchId, type: 'CHECK_IN', timestamp: { gte: todayStart } },
            }),
            prisma_1.prisma.attendanceLog.groupBy({
                by: ['memberId'],
                where: { branchId: query.branchId, type: 'CHECK_IN', timestamp: { gte: weekStart } },
            }),
        ]);
        res.json({
            success: true,
            data: {
                today: { checkIns: todayCount, uniqueMembers: uniqueTodayMembers.length },
                week: { checkIns: weekCount, uniqueMembers: uniqueWeekMembers.length },
                month: { checkIns: monthCount },
            },
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getStats = getStats;
//# sourceMappingURL=attendance.controller.js.map