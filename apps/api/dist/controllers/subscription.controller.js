"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getExpiringSoon = exports.getMemberActiveSubscription = exports.updateSubscriptionStatus = exports.subscribeMember = exports.deletePlan = exports.updatePlan = exports.createPlan = exports.listPlans = void 0;
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const createPlanSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(100),
    description: zod_1.z.string().optional(),
    durationDays: zod_1.z.number().int().positive(),
    price: zod_1.z.number().positive(),
    features: zod_1.z.array(zod_1.z.string()).default([]),
    maxFreeze: zod_1.z.number().int().nonnegative().default(0),
    branchIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
});
const updatePlanSchema = createPlanSchema.partial();
const listPlansSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(20),
    isActive: zod_1.z
        .string()
        .optional()
        .transform((v) => (v === undefined ? undefined : v === 'true')),
    branchId: zod_1.z.string().uuid().optional(),
});
const subscribeSchema = zod_1.z.object({
    planId: zod_1.z.string().uuid(),
    branchId: zod_1.z.string().uuid(),
    startDate: zod_1.z.string().datetime(),
    autoRenew: zod_1.z.boolean().default(false),
    notes: zod_1.z.string().optional(),
});
const updateStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['ACTIVE', 'INACTIVE', 'PAUSED', 'CANCELLED']),
    frozenUntil: zod_1.z.string().datetime().optional(),
    notes: zod_1.z.string().optional(),
});
const expiringSoonSchema = zod_1.z.object({
    branchId: zod_1.z.string().uuid().optional(),
    days: zod_1.z.coerce.number().int().positive().max(30).default(7),
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(20),
});
const subscriptionSelect = {
    id: true,
    memberId: true,
    planId: true,
    branchId: true,
    startDate: true,
    endDate: true,
    status: true,
    autoRenew: true,
    freezeCount: true,
    frozenAt: true,
    frozenUntil: true,
    notes: true,
    createdAt: true,
    updatedAt: true,
    plan: { select: { id: true, name: true, durationDays: true, price: true, features: true } },
    member: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
};
const listPlans = async (req, res, next) => {
    try {
        const query = listPlansSchema.parse(req.query);
        const { orgId } = req.user;
        const where = { orgId };
        if (query.isActive !== undefined)
            where.isActive = query.isActive;
        if (query.branchId) {
            where.branches = { some: { id: query.branchId } };
        }
        const skip = (query.page - 1) * query.limit;
        const [plans, total] = await Promise.all([
            prisma_1.prisma.subscriptionPlan.findMany({
                where,
                include: { branches: { select: { id: true, name: true } } },
                skip,
                take: query.limit,
                orderBy: { price: 'asc' },
            }),
            prisma_1.prisma.subscriptionPlan.count({ where }),
        ]);
        res.json({
            success: true,
            data: { data: plans, total, page: query.page, limit: query.limit, totalPages: Math.ceil(total / query.limit) },
        });
    }
    catch (err) {
        next(err);
    }
};
exports.listPlans = listPlans;
const createPlan = async (req, res, next) => {
    try {
        const body = createPlanSchema.parse(req.body);
        const { orgId } = req.user;
        const plan = await prisma_1.prisma.subscriptionPlan.create({
            data: {
                orgId,
                name: body.name,
                description: body.description,
                durationDays: body.durationDays,
                price: body.price,
                features: body.features,
                maxFreeze: body.maxFreeze,
                branches: body.branchIds ? { connect: body.branchIds.map((id) => ({ id })) } : undefined,
            },
            include: { branches: { select: { id: true, name: true } } },
        });
        res.status(201).json({ success: true, data: plan });
    }
    catch (err) {
        next(err);
    }
};
exports.createPlan = createPlan;
const updatePlan = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const body = updatePlanSchema.parse(req.body);
        const { orgId } = req.user;
        const existing = await prisma_1.prisma.subscriptionPlan.findFirst({ where: { id, orgId } });
        if (!existing) {
            res.status(404).json({ success: false, error: 'Plan not found' });
            return;
        }
        const plan = await prisma_1.prisma.subscriptionPlan.update({
            where: { id },
            data: {
                name: body.name,
                description: body.description,
                durationDays: body.durationDays,
                price: body.price,
                features: body.features,
                maxFreeze: body.maxFreeze,
                ...(body.branchIds !== undefined && {
                    branches: { set: body.branchIds.map((bid) => ({ id: bid })) },
                }),
            },
            include: { branches: { select: { id: true, name: true } } },
        });
        res.json({ success: true, data: plan });
    }
    catch (err) {
        next(err);
    }
};
exports.updatePlan = updatePlan;
const deletePlan = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const { orgId } = req.user;
        const existing = await prisma_1.prisma.subscriptionPlan.findFirst({ where: { id, orgId } });
        if (!existing) {
            res.status(404).json({ success: false, error: 'Plan not found' });
            return;
        }
        await prisma_1.prisma.subscriptionPlan.update({ where: { id }, data: { isActive: false } });
        res.json({ success: true, message: 'Plan deactivated' });
    }
    catch (err) {
        next(err);
    }
};
exports.deletePlan = deletePlan;
const subscribeMember = async (req, res, next) => {
    try {
        const memberId = req.params['memberId'];
        const body = subscribeSchema.parse(req.body);
        const { orgId } = req.user;
        const [member, plan, branch] = await Promise.all([
            prisma_1.prisma.user.findFirst({ where: { id: memberId, orgId } }),
            prisma_1.prisma.subscriptionPlan.findFirst({ where: { id: body.planId, orgId, isActive: true } }),
            prisma_1.prisma.branch.findFirst({ where: { id: body.branchId, orgId } }),
        ]);
        if (!member) {
            res.status(404).json({ success: false, error: 'Member not found' });
            return;
        }
        if (!plan) {
            res.status(404).json({ success: false, error: 'Plan not found or inactive' });
            return;
        }
        if (!branch) {
            res.status(404).json({ success: false, error: 'Branch not found' });
            return;
        }
        const startDate = new Date(body.startDate);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + plan.durationDays);
        const subscription = await prisma_1.prisma.memberSubscription.create({
            data: {
                memberId,
                planId: body.planId,
                branchId: body.branchId,
                startDate,
                endDate,
                autoRenew: body.autoRenew,
                notes: body.notes,
            },
            select: subscriptionSelect,
        });
        res.status(201).json({ success: true, data: subscription });
    }
    catch (err) {
        next(err);
    }
};
exports.subscribeMember = subscribeMember;
const updateSubscriptionStatus = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const body = updateStatusSchema.parse(req.body);
        const { orgId } = req.user;
        const existing = await prisma_1.prisma.memberSubscription.findFirst({
            where: { id, member: { orgId } },
        });
        if (!existing) {
            res.status(404).json({ success: false, error: 'Subscription not found' });
            return;
        }
        const data = { status: body.status };
        if (body.status === 'PAUSED') {
            if (existing.freezeCount >= (await prisma_1.prisma.subscriptionPlan.findUnique({ where: { id: existing.planId } })).maxFreeze) {
                res.status(400).json({ success: false, error: 'Maximum freeze count reached for this plan' });
                return;
            }
            data.frozenAt = new Date();
            data.frozenUntil = body.frozenUntil ? new Date(body.frozenUntil) : null;
            data.freezeCount = { increment: 1 };
        }
        const subscription = await prisma_1.prisma.memberSubscription.update({
            where: { id },
            data,
            select: subscriptionSelect,
        });
        res.json({ success: true, data: subscription });
    }
    catch (err) {
        next(err);
    }
};
exports.updateSubscriptionStatus = updateSubscriptionStatus;
const getMemberActiveSubscription = async (req, res, next) => {
    try {
        const memberId = req.params['memberId'];
        const { orgId, userId, role } = req.user;
        if (role === 'MEMBER' && memberId !== userId) {
            res.status(403).json({ success: false, error: 'Access denied' });
            return;
        }
        const member = await prisma_1.prisma.user.findFirst({ where: { id: memberId, orgId } });
        if (!member) {
            res.status(404).json({ success: false, error: 'Member not found' });
            return;
        }
        const subscription = await prisma_1.prisma.memberSubscription.findFirst({
            where: { memberId, status: 'ACTIVE' },
            select: subscriptionSelect,
            orderBy: { endDate: 'desc' },
        });
        res.json({ success: true, data: subscription });
    }
    catch (err) {
        next(err);
    }
};
exports.getMemberActiveSubscription = getMemberActiveSubscription;
const getExpiringSoon = async (req, res, next) => {
    try {
        const query = expiringSoonSchema.parse(req.query);
        const { orgId } = req.user;
        const now = new Date();
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() + query.days);
        const where = {
            member: { orgId },
            status: 'ACTIVE',
            endDate: { gte: now, lte: cutoff },
        };
        if (query.branchId)
            where.branchId = query.branchId;
        const skip = (query.page - 1) * query.limit;
        const [subscriptions, total] = await Promise.all([
            prisma_1.prisma.memberSubscription.findMany({
                where,
                select: subscriptionSelect,
                skip,
                take: query.limit,
                orderBy: { endDate: 'asc' },
            }),
            prisma_1.prisma.memberSubscription.count({ where }),
        ]);
        res.json({
            success: true,
            data: {
                data: subscriptions,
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
exports.getExpiringSoon = getExpiringSoon;
//# sourceMappingURL=subscription.controller.js.map