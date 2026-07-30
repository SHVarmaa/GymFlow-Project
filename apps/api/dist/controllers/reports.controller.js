"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.subscriptionsReport = exports.membersReport = exports.attendanceReport = exports.revenueReport = void 0;
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const revenueSchema = zod_1.z.object({
    period: zod_1.z.enum(['daily', 'weekly', 'monthly']).default('monthly'),
    from: zod_1.z.string().datetime().optional(),
    to: zod_1.z.string().datetime().optional(),
    branchId: zod_1.z.string().uuid().optional(),
});
const attendanceReportSchema = zod_1.z.object({
    from: zod_1.z.string().datetime().optional(),
    to: zod_1.z.string().datetime().optional(),
    branchId: zod_1.z.string().uuid().optional(),
});
const membersReportSchema = zod_1.z.object({
    period: zod_1.z.enum(['daily', 'weekly', 'monthly']).default('monthly'),
    from: zod_1.z.string().datetime().optional(),
    to: zod_1.z.string().datetime().optional(),
    branchId: zod_1.z.string().uuid().optional(),
});
const subscriptionsReportSchema = zod_1.z.object({
    branchId: zod_1.z.string().uuid().optional(),
});
function groupByPeriod(items, period) {
    const map = new Map();
    for (const item of items) {
        const d = item.date;
        let label;
        if (period === 'daily') {
            label = d.toISOString().slice(0, 10);
        }
        else if (period === 'weekly') {
            const day = d.getDay();
            const weekStart = new Date(d);
            weekStart.setDate(d.getDate() - day);
            label = weekStart.toISOString().slice(0, 10);
        }
        else {
            label = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        }
        const existing = map.get(label) ?? { total: 0, count: 0 };
        map.set(label, { total: existing.total + item.amount, count: existing.count + 1 });
    }
    return Array.from(map.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([label, v]) => ({ label, ...v }));
}
function groupDatesByPeriod(dates, period) {
    const map = new Map();
    for (const d of dates) {
        let label;
        if (period === 'daily') {
            label = d.toISOString().slice(0, 10);
        }
        else if (period === 'weekly') {
            const day = d.getDay();
            const weekStart = new Date(d);
            weekStart.setDate(d.getDate() - day);
            label = weekStart.toISOString().slice(0, 10);
        }
        else {
            label = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        }
        map.set(label, (map.get(label) ?? 0) + 1);
    }
    return Array.from(map.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([label, count]) => ({ label, count }));
}
const revenueReport = async (req, res, next) => {
    try {
        const query = revenueSchema.parse(req.query);
        const { orgId } = req.user;
        const where = { orgId, status: 'SUCCESS' };
        if (query.branchId)
            where.branchId = query.branchId;
        const defaultFrom = new Date();
        defaultFrom.setMonth(defaultFrom.getMonth() - 3);
        where.paidAt = {
            gte: query.from ? new Date(query.from) : defaultFrom,
            ...(query.to ? { lte: new Date(query.to) } : {}),
        };
        const payments = await prisma_1.prisma.payment.findMany({
            where,
            select: { paidAt: true, amount: true, method: true, branchId: true },
            orderBy: { paidAt: 'asc' },
        });
        const grouped = groupByPeriod(payments
            .filter((p) => p.paidAt !== null)
            .map((p) => ({ date: p.paidAt, amount: p.amount })), query.period);
        const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
        const byMethod = payments.reduce((acc, p) => {
            acc[p.method] = (acc[p.method] ?? 0) + p.amount;
            return acc;
        }, {});
        const byBranch = await prisma_1.prisma.payment.groupBy({
            by: ['branchId'],
            where,
            _sum: { amount: true },
            _count: true,
        });
        const branchIds = byBranch.map((b) => b.branchId);
        const branches = await prisma_1.prisma.branch.findMany({
            where: { id: { in: branchIds } },
            select: { id: true, name: true },
        });
        const branchMap = new Map(branches.map((b) => [b.id, b.name]));
        res.json({
            success: true,
            data: {
                period: query.period,
                totalRevenue,
                transactionCount: payments.length,
                trend: grouped,
                byMethod,
                byBranch: byBranch.map((b) => ({
                    branchId: b.branchId,
                    branchName: branchMap.get(b.branchId) ?? 'Unknown',
                    amount: b._sum.amount ?? 0,
                    count: b._count,
                })),
            },
        });
    }
    catch (err) {
        next(err);
    }
};
exports.revenueReport = revenueReport;
const attendanceReport = async (req, res, next) => {
    try {
        const query = attendanceReportSchema.parse(req.query);
        const { orgId } = req.user;
        const defaultFrom = new Date();
        defaultFrom.setDate(defaultFrom.getDate() - 30);
        const where = {
            branch: { orgId },
            type: 'CHECK_IN',
            timestamp: {
                gte: query.from ? new Date(query.from) : defaultFrom,
                ...(query.to ? { lte: new Date(query.to) } : {}),
            },
        };
        if (query.branchId)
            where.branchId = query.branchId;
        const logs = await prisma_1.prisma.attendanceLog.findMany({
            where,
            select: { timestamp: true, branchId: true },
            orderBy: { timestamp: 'asc' },
        });
        const heatmap = groupDatesByPeriod(logs.map((l) => l.timestamp), 'daily');
        const byBranchMap = new Map();
        for (const log of logs) {
            byBranchMap.set(log.branchId, (byBranchMap.get(log.branchId) ?? 0) + 1);
        }
        const branchIds = Array.from(byBranchMap.keys());
        const branches = await prisma_1.prisma.branch.findMany({
            where: { id: { in: branchIds } },
            select: { id: true, name: true },
        });
        const branchMap = new Map(branches.map((b) => [b.id, b.name]));
        res.json({
            success: true,
            data: {
                totalCheckIns: logs.length,
                heatmap,
                byBranch: branchIds.map((id) => ({
                    branchId: id,
                    branchName: branchMap.get(id) ?? 'Unknown',
                    count: byBranchMap.get(id) ?? 0,
                })),
            },
        });
    }
    catch (err) {
        next(err);
    }
};
exports.attendanceReport = attendanceReport;
const membersReport = async (req, res, next) => {
    try {
        const query = membersReportSchema.parse(req.query);
        const { orgId } = req.user;
        const defaultFrom = new Date();
        defaultFrom.setMonth(defaultFrom.getMonth() - 6);
        const where = {
            orgId,
            role: 'MEMBER',
            createdAt: {
                gte: query.from ? new Date(query.from) : defaultFrom,
                ...(query.to ? { lte: new Date(query.to) } : {}),
            },
        };
        if (query.branchId)
            where.branchId = query.branchId;
        const [newMembers, totalMembers, cancelledSubs, totalActiveSubs] = await Promise.all([
            prisma_1.prisma.user.findMany({ where, select: { createdAt: true }, orderBy: { createdAt: 'asc' } }),
            prisma_1.prisma.user.count({ where: { orgId, role: 'MEMBER' } }),
            prisma_1.prisma.memberSubscription.count({
                where: {
                    member: { orgId },
                    status: 'CANCELLED',
                    updatedAt: {
                        gte: query.from ? new Date(query.from) : defaultFrom,
                    },
                    ...(query.branchId ? { branchId: query.branchId } : {}),
                },
            }),
            prisma_1.prisma.memberSubscription.count({
                where: {
                    member: { orgId },
                    status: 'ACTIVE',
                    ...(query.branchId ? { branchId: query.branchId } : {}),
                },
            }),
        ]);
        const grouped = groupDatesByPeriod(newMembers.map((m) => m.createdAt), query.period);
        const churnRate = totalActiveSubs > 0
            ? parseFloat(((cancelledSubs / (totalActiveSubs + cancelledSubs)) * 100).toFixed(2))
            : 0;
        res.json({
            success: true,
            data: {
                period: query.period,
                totalMembers,
                newMembersInPeriod: newMembers.length,
                churnRate,
                trend: grouped,
            },
        });
    }
    catch (err) {
        next(err);
    }
};
exports.membersReport = membersReport;
const subscriptionsReport = async (req, res, next) => {
    try {
        const query = subscriptionsReportSchema.parse(req.query);
        const { orgId } = req.user;
        const baseWhere = {
            member: { orgId },
            ...(query.branchId ? { branchId: query.branchId } : {}),
        };
        const now = new Date();
        const in30Days = new Date();
        in30Days.setDate(in30Days.getDate() + 30);
        const [planDist, statusDist, expiringNext7, expiringNext30] = await Promise.all([
            prisma_1.prisma.memberSubscription.groupBy({
                by: ['planId'],
                where: { ...baseWhere, status: 'ACTIVE' },
                _count: true,
            }),
            prisma_1.prisma.memberSubscription.groupBy({
                by: ['status'],
                where: baseWhere,
                _count: true,
            }),
            prisma_1.prisma.memberSubscription.count({
                where: { ...baseWhere, status: 'ACTIVE', endDate: { gte: now, lte: new Date(now.getTime() + 7 * 86400000) } },
            }),
            prisma_1.prisma.memberSubscription.count({
                where: { ...baseWhere, status: 'ACTIVE', endDate: { gte: now, lte: in30Days } },
            }),
        ]);
        const planIds = planDist.map((p) => p.planId);
        const plans = await prisma_1.prisma.subscriptionPlan.findMany({
            where: { id: { in: planIds } },
            select: { id: true, name: true, price: true, durationDays: true },
        });
        const planMap = new Map(plans.map((p) => [p.id, p]));
        res.json({
            success: true,
            data: {
                planDistribution: planDist.map((p) => ({
                    plan: planMap.get(p.planId),
                    count: p._count,
                })),
                statusDistribution: statusDist.map((s) => ({
                    status: s.status,
                    count: s._count,
                })),
                expiryForecast: {
                    next7Days: expiringNext7,
                    next30Days: expiringNext30,
                },
            },
        });
    }
    catch (err) {
        next(err);
    }
};
exports.subscriptionsReport = subscriptionsReport;
//# sourceMappingURL=reports.controller.js.map