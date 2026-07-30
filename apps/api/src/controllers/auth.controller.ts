import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import { prisma } from '@/lib/prisma';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  signResetToken,
  verifyResetToken,
  hashToken,
  refreshTokenExpiry,
} from '@/lib/jwt';
import { hashPassword, comparePassword } from '@/lib/bcrypt';
import type { Role } from '@prisma/client';

const registerSchema = z.object({
  orgName: z.string().min(2).max(100),
  orgSlug: z
    .string()
    .min(2)
    .max(50)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens only'),
  adminEmail: z.string().email(),
  adminPassword: z.string().min(8).max(100),
  adminFirstName: z.string().min(1).max(50),
  adminLastName: z.string().min(1).max(50),
  orgPhone: z.string().optional(),
  orgAddress: z.string().optional(),
  orgEmail: z.string().email().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  orgSlug: z.string().optional(),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

const logoutSchema = z.object({
  refreshToken: z.string().min(1),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
  orgSlug: z.string().optional(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8).max(100),
});

async function issueTokenPair(
  userId: string,
  orgId: string,
  branchId: string | null,
  role: Role,
): Promise<{ accessToken: string; refreshToken: string }> {
  const payload = { userId, orgId, branchId: branchId ?? undefined, role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await prisma.refreshToken.create({
    data: {
      userId,
      token: hashToken(refreshToken),
      expiresAt: refreshTokenExpiry(),
    },
  });

  return { accessToken, refreshToken };
}

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const body = registerSchema.parse(req.body);

    const slugTaken = await prisma.organization.findUnique({ where: { slug: body.orgSlug } });
    if (slugTaken) {
      res.status(409).json({ success: false, error: 'Organization slug already taken' });
      return;
    }

    const passwordHash = await hashPassword(body.adminPassword);

    const org = await prisma.organization.create({
      data: {
        name: body.orgName,
        slug: body.orgSlug,
        phone: body.orgPhone,
        address: body.orgAddress,
        email: body.orgEmail,
        users: {
          create: {
            email: body.adminEmail,
            passwordHash,
            firstName: body.adminFirstName,
            lastName: body.adminLastName,
            role: 'ORG_ADMIN',
            referralCode: randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase(),
          },
        },
      },
      include: { users: true },
    });

    const admin = org.users[0]!;
    const { accessToken, refreshToken } = await issueTokenPair(
      admin.id,
      org.id,
      null,
      'ORG_ADMIN',
    );

    res.status(201).json({
      success: true,
      message: 'Organization registered successfully',
      data: {
        organization: { id: org.id, name: org.name, slug: org.slug },
        user: {
          id: admin.id,
          email: admin.email,
          firstName: admin.firstName,
          lastName: admin.lastName,
          role: admin.role,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, password, orgSlug } = loginSchema.parse(req.body);

    let user: Awaited<ReturnType<typeof prisma.user.findUnique>> | undefined;

    if (orgSlug) {
      const org = await prisma.organization.findUnique({ where: { slug: orgSlug } });
      if (!org) {
        res.status(401).json({ success: false, error: 'Invalid credentials' });
        return;
      }
      user = await prisma.user.findUnique({
        where: { email_orgId: { email, orgId: org.id } },
      });
    } else {
      const users = await prisma.user.findMany({ where: { email }, take: 2 });
      if (users.length > 1) {
        res.status(400).json({
          success: false,
          error: 'Multiple accounts found. Please provide orgSlug to identify your organization.',
        });
        return;
      }
      user = users[0];
    }

    if (!user || !(await comparePassword(password, user.passwordHash))) {
      res.status(401).json({ success: false, error: 'Invalid credentials' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ success: false, error: 'Account has been deactivated' });
      return;
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    const { accessToken, refreshToken } = await issueTokenPair(
      user.id,
      user.orgId,
      user.branchId,
      user.role as Role,
    );

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          orgId: user.orgId,
          branchId: user.branchId,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);

    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      res.status(401).json({ success: false, error: 'Invalid or expired refresh token' });
      return;
    }

    const tokenHash = hashToken(refreshToken);
    const stored = await prisma.refreshToken.findUnique({ where: { token: tokenHash } });

    if (!stored || stored.expiresAt < new Date()) {
      res.status(401).json({ success: false, error: 'Refresh token revoked or expired' });
      return;
    }

    await prisma.refreshToken.delete({ where: { id: stored.id } });

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user || !user.isActive) {
      res.status(401).json({ success: false, error: 'User not found or deactivated' });
      return;
    }

    const { accessToken, refreshToken: newRefreshToken } = await issueTokenPair(
      user.id,
      user.orgId,
      user.branchId,
      user.role as Role,
    );

    res.json({ success: true, data: { accessToken, refreshToken: newRefreshToken } });
  } catch (err) {
    next(err);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { refreshToken } = logoutSchema.parse(req.body);
    await prisma.refreshToken.deleteMany({ where: { token: hashToken(refreshToken) } });
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, orgSlug } = forgotPasswordSchema.parse(req.body);

    let user: Awaited<ReturnType<typeof prisma.user.findFirst>> | null = null;

    if (orgSlug) {
      const org = await prisma.organization.findUnique({ where: { slug: orgSlug } });
      if (org) {
        user = await prisma.user.findUnique({
          where: { email_orgId: { email, orgId: org.id } },
        });
      }
    } else {
      user = await prisma.user.findFirst({ where: { email } });
    }

    if (user) {
      const resetToken = signResetToken(user.id);
      const resetUrl = `${process.env.FRONTEND_URL ?? 'http://localhost:3000'}/reset-password?token=${resetToken}`;
      console.info(`[PasswordReset] ${user.email} → ${resetUrl}`);
    }

    res.json({
      success: true,
      message: 'If an account exists with that email, a password reset link has been sent.',
    });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { token, newPassword } = resetPasswordSchema.parse(req.body);

    let decoded: { userId: string; purpose: string };
    try {
      decoded = verifyResetToken(token);
    } catch {
      res.status(400).json({ success: false, error: 'Invalid or expired reset token' });
      return;
    }

    if (decoded.purpose !== 'password_reset') {
      res.status(400).json({ success: false, error: 'Invalid token purpose' });
      return;
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({ where: { id: decoded.userId }, data: { passwordHash } });
    await prisma.refreshToken.deleteMany({ where: { userId: decoded.userId } });

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    next(err);
  }
};
