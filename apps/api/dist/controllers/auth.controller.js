"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPassword = exports.forgotPassword = exports.logout = exports.refresh = exports.login = exports.register = void 0;
const zod_1 = require("zod");
const crypto_1 = require("crypto");
const prisma_1 = require("../lib/prisma");
const jwt_1 = require("../lib/jwt");
const bcrypt_1 = require("../lib/bcrypt");
const registerSchema = zod_1.z.object({
    orgName: zod_1.z.string().min(2).max(100),
    orgSlug: zod_1.z
        .string()
        .min(2)
        .max(50)
        .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens only'),
    adminEmail: zod_1.z.string().email(),
    adminPassword: zod_1.z.string().min(8).max(100),
    adminFirstName: zod_1.z.string().min(1).max(50),
    adminLastName: zod_1.z.string().min(1).max(50),
    orgPhone: zod_1.z.string().optional(),
    orgAddress: zod_1.z.string().optional(),
    orgEmail: zod_1.z.string().email().optional(),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(1),
    orgSlug: zod_1.z.string().optional(),
});
const refreshSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1),
});
const logoutSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1),
});
const forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    orgSlug: zod_1.z.string().optional(),
});
const resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(1),
    newPassword: zod_1.z.string().min(8).max(100),
});
async function issueTokenPair(userId, orgId, branchId, role) {
    const payload = { userId, orgId, branchId: branchId ?? undefined, role };
    const accessToken = (0, jwt_1.signAccessToken)(payload);
    const refreshToken = (0, jwt_1.signRefreshToken)(payload);
    await prisma_1.prisma.refreshToken.create({
        data: {
            userId,
            token: (0, jwt_1.hashToken)(refreshToken),
            expiresAt: (0, jwt_1.refreshTokenExpiry)(),
        },
    });
    return { accessToken, refreshToken };
}
const register = async (req, res, next) => {
    try {
        const body = registerSchema.parse(req.body);
        const slugTaken = await prisma_1.prisma.organization.findUnique({ where: { slug: body.orgSlug } });
        if (slugTaken) {
            res.status(409).json({ success: false, error: 'Organization slug already taken' });
            return;
        }
        const passwordHash = await (0, bcrypt_1.hashPassword)(body.adminPassword);
        const org = await prisma_1.prisma.organization.create({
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
                        referralCode: (0, crypto_1.randomUUID)().replace(/-/g, '').slice(0, 8).toUpperCase(),
                    },
                },
            },
            include: { users: true },
        });
        const admin = org.users[0];
        const { accessToken, refreshToken } = await issueTokenPair(admin.id, org.id, null, 'ORG_ADMIN');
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
    }
    catch (err) {
        next(err);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const { email, password, orgSlug } = loginSchema.parse(req.body);
        let user;
        if (orgSlug) {
            const org = await prisma_1.prisma.organization.findUnique({ where: { slug: orgSlug } });
            if (!org) {
                res.status(401).json({ success: false, error: 'Invalid credentials' });
                return;
            }
            user = await prisma_1.prisma.user.findUnique({
                where: { email_orgId: { email, orgId: org.id } },
            });
        }
        else {
            const users = await prisma_1.prisma.user.findMany({ where: { email }, take: 2 });
            if (users.length > 1) {
                res.status(400).json({
                    success: false,
                    error: 'Multiple accounts found. Please provide orgSlug to identify your organization.',
                });
                return;
            }
            user = users[0];
        }
        if (!user || !(await (0, bcrypt_1.comparePassword)(password, user.passwordHash))) {
            res.status(401).json({ success: false, error: 'Invalid credentials' });
            return;
        }
        if (!user.isActive) {
            res.status(403).json({ success: false, error: 'Account has been deactivated' });
            return;
        }
        await prisma_1.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
        const { accessToken, refreshToken } = await issueTokenPair(user.id, user.orgId, user.branchId, user.role);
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
    }
    catch (err) {
        next(err);
    }
};
exports.login = login;
const refresh = async (req, res, next) => {
    try {
        const { refreshToken } = refreshSchema.parse(req.body);
        let payload;
        try {
            payload = (0, jwt_1.verifyRefreshToken)(refreshToken);
        }
        catch {
            res.status(401).json({ success: false, error: 'Invalid or expired refresh token' });
            return;
        }
        const tokenHash = (0, jwt_1.hashToken)(refreshToken);
        const stored = await prisma_1.prisma.refreshToken.findUnique({ where: { token: tokenHash } });
        if (!stored || stored.expiresAt < new Date()) {
            res.status(401).json({ success: false, error: 'Refresh token revoked or expired' });
            return;
        }
        await prisma_1.prisma.refreshToken.delete({ where: { id: stored.id } });
        const user = await prisma_1.prisma.user.findUnique({ where: { id: payload.userId } });
        if (!user || !user.isActive) {
            res.status(401).json({ success: false, error: 'User not found or deactivated' });
            return;
        }
        const { accessToken, refreshToken: newRefreshToken } = await issueTokenPair(user.id, user.orgId, user.branchId, user.role);
        res.json({ success: true, data: { accessToken, refreshToken: newRefreshToken } });
    }
    catch (err) {
        next(err);
    }
};
exports.refresh = refresh;
const logout = async (req, res, next) => {
    try {
        const { refreshToken } = logoutSchema.parse(req.body);
        await prisma_1.prisma.refreshToken.deleteMany({ where: { token: (0, jwt_1.hashToken)(refreshToken) } });
        res.json({ success: true, message: 'Logged out successfully' });
    }
    catch (err) {
        next(err);
    }
};
exports.logout = logout;
const forgotPassword = async (req, res, next) => {
    try {
        const { email, orgSlug } = forgotPasswordSchema.parse(req.body);
        let user = null;
        if (orgSlug) {
            const org = await prisma_1.prisma.organization.findUnique({ where: { slug: orgSlug } });
            if (org) {
                user = await prisma_1.prisma.user.findUnique({
                    where: { email_orgId: { email, orgId: org.id } },
                });
            }
        }
        else {
            user = await prisma_1.prisma.user.findFirst({ where: { email } });
        }
        if (user) {
            const resetToken = (0, jwt_1.signResetToken)(user.id);
            const resetUrl = `${process.env.FRONTEND_URL ?? 'http://localhost:3000'}/reset-password?token=${resetToken}`;
            console.info(`[PasswordReset] ${user.email} → ${resetUrl}`);
        }
        res.json({
            success: true,
            message: 'If an account exists with that email, a password reset link has been sent.',
        });
    }
    catch (err) {
        next(err);
    }
};
exports.forgotPassword = forgotPassword;
const resetPassword = async (req, res, next) => {
    try {
        const { token, newPassword } = resetPasswordSchema.parse(req.body);
        let decoded;
        try {
            decoded = (0, jwt_1.verifyResetToken)(token);
        }
        catch {
            res.status(400).json({ success: false, error: 'Invalid or expired reset token' });
            return;
        }
        if (decoded.purpose !== 'password_reset') {
            res.status(400).json({ success: false, error: 'Invalid token purpose' });
            return;
        }
        const passwordHash = await (0, bcrypt_1.hashPassword)(newPassword);
        await prisma_1.prisma.user.update({ where: { id: decoded.userId }, data: { passwordHash } });
        await prisma_1.prisma.refreshToken.deleteMany({ where: { userId: decoded.userId } });
        res.json({ success: true, message: 'Password reset successfully' });
    }
    catch (err) {
        next(err);
    }
};
exports.resetPassword = resetPassword;
//# sourceMappingURL=auth.controller.js.map