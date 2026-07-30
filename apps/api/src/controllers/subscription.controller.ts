import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

const createPlanSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  durationDays: z.number().int().positive(),
  price: z.number().positive(),
  features: z.array(z.string()).default([]),
  maxFreeze: z.number().int().nonnegative().default(0),
  branchIds: z.array(z.string().uuid()).optional(),
});

const updatePlanSchema = createPlanSchema.partial();

const listPlansSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  isActive: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  branchId: z.string().uuid().optional(),
});

const subscribeSchema = z.object({
  planId: z.string().uuid(),
  branchId: z.string().uuid(),
  startDate: z.string().datetime(),
  autoRenew: z.boolean().default(false),
  notes: z.string().optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'PAUSED', 'CANCELLED']),
  frozenUntil: z.string().datetime().optional(),
  notes: z.string().optional(),
});

const expiringSoonSchema = z.object({
  branchId: z.string().uuid().optional(),
  days: z.coerce.number().int().positive().max(30).default(7),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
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
} satisfies Prisma.MemberSubscriptionSelect;

export const listPlans = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listPlansSchema.parse(req.query);
    const { orgId } = req.user;

    const where: Prisma.SubscriptionPlanWhereInput = { orgId };
    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.branchId) {
      where.branches = { some: { id: query.branchId } };
    }

    const skip = (query.page - 1) * query.limit;
    const [plans, total] = await Promise.all([
      prisma.subscriptionPlan.findMany({
        where,
        include: { branches: { select: { id: true, name: true } } },
        skip,
        take: query.limit,
        orderBy: { price: 'asc' },
      }),
      prisma.subscriptionPlan.count({ where }),
    ]);

    res.json({
      success: true,
      data: { data: plans, total, page: query.page, limit: query.limit, totalPages: Math.ceil(total / query.limit) },
    });
  } catch (err) {
    next(err);
  }
};

export const createPlan = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = createPlanSchema.parse(req.body);
    const { orgId } = req.user;

    const plan = await prisma.subscriptionPlan.create({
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
  } catch (err) {
    next(err);
  }
};

export const updatePlan = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const body = updatePlanSchema.parse(req.body);
    const { orgId } = req.user;

    const existing = await prisma.subscriptionPlan.findFirst({ where: { id, orgId } });
    if (!existing) {
      res.status(404).json({ success: false, error: 'Plan not found' });
      return;
    }

    const plan = await prisma.subscriptionPlan.update({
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
  } catch (err) {
    next(err);
  }
};

export const deletePlan = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const { orgId } = req.user;

    const existing = await prisma.subscriptionPlan.findFirst({ where: { id, orgId } });
    if (!existing) {
      res.status(404).json({ success: false, error: 'Plan not found' });
      return;
    }

    await prisma.subscriptionPlan.update({ where: { id }, data: { isActive: false } });
    res.json({ success: true, message: 'Plan deactivated' });
  } catch (err) {
    next(err);
  }
};

export const subscribeMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const memberId = req.params['memberId'] as string;
    const body = subscribeSchema.parse(req.body);
    const { orgId } = req.user;

    const [member, plan, branch] = await Promise.all([
      prisma.user.findFirst({ where: { id: memberId, orgId } }),
      prisma.subscriptionPlan.findFirst({ where: { id: body.planId, orgId, isActive: true } }),
      prisma.branch.findFirst({ where: { id: body.branchId, orgId } }),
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

    const subscription = await prisma.memberSubscription.create({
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
  } catch (err) {
    next(err);
  }
};

export const updateSubscriptionStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const body = updateStatusSchema.parse(req.body);
    const { orgId } = req.user;

    const existing = await prisma.memberSubscription.findFirst({
      where: { id, member: { orgId } },
    });
    if (!existing) {
      res.status(404).json({ success: false, error: 'Subscription not found' });
      return;
    }

    const data: Prisma.MemberSubscriptionUpdateInput = { status: body.status };

    if (body.status === 'PAUSED') {
      if (existing.freezeCount >= (await prisma.subscriptionPlan.findUnique({ where: { id: existing.planId } }))!.maxFreeze) {
        res.status(400).json({ success: false, error: 'Maximum freeze count reached for this plan' });
        return;
      }
      data.frozenAt = new Date();
      data.frozenUntil = body.frozenUntil ? new Date(body.frozenUntil) : null;
      data.freezeCount = { increment: 1 };
    }

    const subscription = await prisma.memberSubscription.update({
      where: { id },
      data,
      select: subscriptionSelect,
    });

    res.json({ success: true, data: subscription });
  } catch (err) {
    next(err);
  }
};

export const getMemberActiveSubscription = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const memberId = req.params['memberId'] as string;
    const { orgId, userId, role } = req.user;

    if (role === 'MEMBER' && memberId !== userId) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    const member = await prisma.user.findFirst({ where: { id: memberId, orgId } });
    if (!member) {
      res.status(404).json({ success: false, error: 'Member not found' });
      return;
    }

    const subscription = await prisma.memberSubscription.findFirst({
      where: { memberId, status: 'ACTIVE' },
      select: subscriptionSelect,
      orderBy: { endDate: 'desc' },
    });

    res.json({ success: true, data: subscription });
  } catch (err) {
    next(err);
  }
};

export const getExpiringSoon = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = expiringSoonSchema.parse(req.query);
    const { orgId } = req.user;

    const now = new Date();
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + query.days);

    const where: Prisma.MemberSubscriptionWhereInput = {
      member: { orgId },
      status: 'ACTIVE',
      endDate: { gte: now, lte: cutoff },
    };
    if (query.branchId) where.branchId = query.branchId;

    const skip = (query.page - 1) * query.limit;
    const [subscriptions, total] = await Promise.all([
      prisma.memberSubscription.findMany({
        where,
        select: subscriptionSelect,
        skip,
        take: query.limit,
        orderBy: { endDate: 'asc' },
      }),
      prisma.memberSubscription.count({ where }),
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
  } catch (err) {
    next(err);
  }
};
