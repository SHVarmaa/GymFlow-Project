import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

const createPaymentSchema = z.object({
  branchId: z.string().uuid(),
  memberId: z.string().uuid(),
  subscriptionId: z.string().uuid().optional(),
  amount: z.number().positive(),
  currency: z.string().length(3).default('INR'),
  method: z.enum(['CASH', 'CARD', 'UPI', 'NET_BANKING', 'WALLET']),
  status: z.enum(['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED']).default('PENDING'),
  referenceId: z.string().optional(),
  notes: z.string().optional(),
  paidAt: z.string().datetime().optional(),
});

const listPaymentsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  memberId: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
  status: z.enum(['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED']).optional(),
  method: z.enum(['CASH', 'CARD', 'UPI', 'NET_BANKING', 'WALLET']).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED']),
  referenceId: z.string().optional(),
  gatewayOrderId: z.string().optional(),
  gatewayPaymentId: z.string().optional(),
  notes: z.string().optional(),
  paidAt: z.string().datetime().optional(),
});

const statsSchema = z.object({
  branchId: z.string().uuid().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

const paymentSelect = {
  id: true,
  orgId: true,
  branchId: true,
  memberId: true,
  subscriptionId: true,
  amount: true,
  currency: true,
  method: true,
  status: true,
  referenceId: true,
  notes: true,
  paidAt: true,
  createdAt: true,
  updatedAt: true,
  member: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
  branch: { select: { id: true, name: true } },
  subscription: { select: { id: true, plan: { select: { id: true, name: true } } } },
} satisfies Prisma.PaymentSelect;

export const createPayment = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = createPaymentSchema.parse(req.body);
    const { orgId, userId } = req.user;

    const [member, branch] = await Promise.all([
      prisma.user.findFirst({ where: { id: body.memberId, orgId } }),
      prisma.branch.findFirst({ where: { id: body.branchId, orgId } }),
    ]);

    if (!member) {
      res.status(404).json({ success: false, error: 'Member not found' });
      return;
    }
    if (!branch) {
      res.status(404).json({ success: false, error: 'Branch not found' });
      return;
    }

    const payment = await prisma.payment.create({
      data: {
        orgId,
        branchId: body.branchId,
        memberId: body.memberId,
        subscriptionId: body.subscriptionId,
        amount: body.amount,
        currency: body.currency,
        method: body.method,
        status: body.status,
        referenceId: body.referenceId,
        notes: body.notes,
        paidAt: body.paidAt ? new Date(body.paidAt) : (body.status === 'SUCCESS' ? new Date() : null),
        createdById: userId,
      },
      select: paymentSelect,
    });

    res.status(201).json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
};

export const listPayments = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listPaymentsSchema.parse(req.query);
    const { orgId } = req.user;

    const where: Prisma.PaymentWhereInput = { orgId };
    if (query.memberId) where.memberId = query.memberId;
    if (query.branchId) where.branchId = query.branchId;
    if (query.status) where.status = query.status;
    if (query.method) where.method = query.method;
    if (query.from || query.to) {
      where.createdAt = {
        ...(query.from ? { gte: new Date(query.from) } : {}),
        ...(query.to ? { lte: new Date(query.to) } : {}),
      };
    }

    const skip = (query.page - 1) * query.limit;
    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        select: paymentSelect,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.payment.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        data: payments,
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

export const getPaymentStats = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = statsSchema.parse(req.query);
    const { orgId } = req.user;

    const where: Prisma.PaymentWhereInput = { orgId, status: 'SUCCESS' };
    if (query.branchId) where.branchId = query.branchId;
    if (query.from || query.to) {
      where.paidAt = {
        ...(query.from ? { gte: new Date(query.from) } : {}),
        ...(query.to ? { lte: new Date(query.to) } : {}),
      };
    }

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    const [totalRevenue, todayRevenue, monthRevenue, yearRevenue, byMethod, recentPayments] =
      await Promise.all([
        prisma.payment.aggregate({ where, _sum: { amount: true }, _count: true }),
        prisma.payment.aggregate({
          where: { ...where, paidAt: { gte: todayStart } },
          _sum: { amount: true },
          _count: true,
        }),
        prisma.payment.aggregate({
          where: { ...where, paidAt: { gte: monthStart } },
          _sum: { amount: true },
          _count: true,
        }),
        prisma.payment.aggregate({
          where: { ...where, paidAt: { gte: yearStart } },
          _sum: { amount: true },
          _count: true,
        }),
        prisma.payment.groupBy({
          by: ['method'],
          where,
          _sum: { amount: true },
          _count: true,
        }),
        prisma.payment.findMany({
          where,
          select: paymentSelect,
          take: 5,
          orderBy: { paidAt: 'desc' },
        }),
      ]);

    res.json({
      success: true,
      data: {
        total: { amount: totalRevenue._sum.amount ?? 0, count: totalRevenue._count },
        today: { amount: todayRevenue._sum.amount ?? 0, count: todayRevenue._count },
        thisMonth: { amount: monthRevenue._sum.amount ?? 0, count: monthRevenue._count },
        thisYear: { amount: yearRevenue._sum.amount ?? 0, count: yearRevenue._count },
        byMethod: byMethod.map((m) => ({
          method: m.method,
          amount: m._sum.amount ?? 0,
          count: m._count,
        })),
        recentPayments,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updatePaymentStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const body = updateStatusSchema.parse(req.body);
    const { orgId } = req.user;

    const existing = await prisma.payment.findFirst({ where: { id, orgId } });
    if (!existing) {
      res.status(404).json({ success: false, error: 'Payment not found' });
      return;
    }

    const payment = await prisma.payment.update({
      where: { id },
      data: {
        status: body.status,
        referenceId: body.referenceId,
        gatewayOrderId: body.gatewayOrderId,
        gatewayPaymentId: body.gatewayPaymentId,
        notes: body.notes,
        paidAt:
          body.paidAt
            ? new Date(body.paidAt)
            : body.status === 'SUCCESS' && !existing.paidAt
            ? new Date()
            : undefined,
      },
      select: paymentSelect,
    });

    res.json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
};
