import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/bcrypt';

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  phone: z.string().optional(),
  role: z.enum(['BRANCH_OWNER', 'TRAINER', 'MEMBER']).default('MEMBER'),
  branchId: z.string().uuid().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']).optional(),
  dateOfBirth: z.string().datetime().optional(),
  height: z.number().positive().optional(),
  weight: z.number().positive().optional(),
  bloodGroup: z.string().max(5).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
});

const updateUserSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  phone: z.string().optional(),
  role: z.enum(['BRANCH_OWNER', 'TRAINER', 'MEMBER']).optional(),
  branchId: z.string().uuid().nullable().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']).optional(),
  dateOfBirth: z.string().datetime().optional(),
  height: z.number().positive().optional(),
  weight: z.number().positive().optional(),
  bloodGroup: z.string().max(5).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
  isActive: z.boolean().optional(),
  photoUrl: z.string().url().optional(),
});

const listUsersSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  role: z.enum(['SUPER_ADMIN', 'ORG_ADMIN', 'BRANCH_OWNER', 'TRAINER', 'MEMBER']).optional(),
  branchId: z.string().uuid().optional(),
  isActive: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
});

const userSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  phone: true,
  role: true,
  gender: true,
  dateOfBirth: true,
  joinedAt: true,
  isActive: true,
  photoUrl: true,
  bloodGroup: true,
  height: true,
  weight: true,
  address: true,
  city: true,
  emergencyContact: true,
  emergencyPhone: true,
  orgId: true,
  branchId: true,
  referralCode: true,
  lastLoginAt: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export const listUsers = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = listUsersSchema.parse(req.query);
    const { userId, orgId, role: callerRole, branchId: callerBranchId } = req.user;

    const where: Prisma.UserWhereInput = { orgId };

    if (callerRole === 'MEMBER') {
      where.id = userId;
    } else if (callerRole === 'TRAINER') {
      const assignments = await prisma.trainerAssignment.findMany({
        where: { trainerId: userId },
        select: { memberId: true },
      });
      where.id = { in: assignments.map((a) => a.memberId) };
    } else if (callerRole === 'BRANCH_OWNER') {
      where.branchId = callerBranchId;
    }

    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search } },
      ];
    }
    if (query.role) where.role = query.role;
    if (query.branchId && callerRole !== 'BRANCH_OWNER') where.branchId = query.branchId;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const skip = (query.page - 1) * query.limit;
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: userSelect,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        data: users,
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

export const getUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const { userId, orgId, role: callerRole, branchId: callerBranchId } = req.user;

    const user = await prisma.user.findFirst({ where: { id, orgId }, select: userSelect });
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    if (callerRole === 'MEMBER' && user.id !== userId) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    if (callerRole === 'TRAINER') {
      const assigned = await prisma.trainerAssignment.findFirst({
        where: { trainerId: userId, memberId: id },
      });
      if (!assigned && user.id !== userId) {
        res.status(403).json({ success: false, error: 'Access denied' });
        return;
      }
    }

    if (callerRole === 'BRANCH_OWNER' && user.branchId !== callerBranchId) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, orgId } = req.user;
    const user = await prisma.user.findFirst({ where: { id: userId, orgId }, select: userSelect });
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = createUserSchema.parse(req.body);
    const { orgId, role: callerRole, branchId: callerBranchId } = req.user;

    if (
      callerRole === 'BRANCH_OWNER' &&
      body.branchId &&
      body.branchId !== callerBranchId
    ) {
      res.status(403).json({ success: false, error: 'Cannot create users for another branch' });
      return;
    }

    const effectiveBranchId =
      callerRole === 'BRANCH_OWNER' ? (callerBranchId ?? body.branchId ?? null) : (body.branchId ?? null);

    const existing = await prisma.user.findUnique({
      where: { email_orgId: { email: body.email, orgId } },
    });
    if (existing) {
      res.status(409).json({ success: false, error: 'Email already registered in this organization' });
      return;
    }

    const passwordHash = await hashPassword(body.password);
    const user = await prisma.user.create({
      data: {
        orgId,
        branchId: effectiveBranchId,
        email: body.email,
        passwordHash,
        firstName: body.firstName,
        lastName: body.lastName,
        phone: body.phone,
        role: body.role,
        gender: body.gender,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
        height: body.height,
        weight: body.weight,
        bloodGroup: body.bloodGroup,
        address: body.address,
        city: body.city,
        emergencyContact: body.emergencyContact,
        emergencyPhone: body.emergencyPhone,
        referralCode: randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase(),
      },
      select: userSelect,
    });

    res.status(201).json({ success: true, data: user, message: 'User created successfully' });
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const body = updateUserSchema.parse(req.body);
    const { userId, orgId, role: callerRole, branchId: callerBranchId } = req.user;

    const existing = await prisma.user.findFirst({ where: { id, orgId } });
    if (!existing) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    if (callerRole === 'MEMBER' && id !== userId) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    if (callerRole === 'BRANCH_OWNER' && existing.branchId !== callerBranchId) {
      res.status(403).json({ success: false, error: 'Access denied' });
      return;
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        phone: body.phone,
        role: body.role,
        branchId: body.branchId !== undefined ? body.branchId : undefined,
        gender: body.gender,
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
        height: body.height,
        weight: body.weight,
        bloodGroup: body.bloodGroup,
        address: body.address,
        city: body.city,
        emergencyContact: body.emergencyContact,
        emergencyPhone: body.emergencyPhone,
        isActive: body.isActive,
        photoUrl: body.photoUrl,
      },
      select: userSelect,
    });

    res.json({ success: true, data: user, message: 'User updated successfully' });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    const { orgId, userId } = req.user;

    if (id === userId) {
      res.status(400).json({ success: false, error: 'Cannot delete your own account' });
      return;
    }

    const existing = await prisma.user.findFirst({ where: { id, orgId } });
    if (!existing) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    await prisma.user.delete({ where: { id } });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
};
