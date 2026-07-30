"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.markAllAsRead = exports.markAsRead = exports.listNotifications = void 0;
const zod_1 = require("zod");
const prisma_1 = require("../lib/prisma");
const listSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(20),
    isRead: zod_1.z
        .string()
        .optional()
        .transform((v) => (v === undefined ? undefined : v === 'true')),
    type: zod_1.z
        .enum(['ATTENDANCE', 'PAYMENT', 'SUBSCRIPTION', 'WORKOUT', 'ANNOUNCEMENT', 'COMMUNITY'])
        .optional(),
});
const listNotifications = async (req, res, next) => {
    try {
        const query = listSchema.parse(req.query);
        const { userId } = req.user;
        const where = {
            userId,
            ...(query.isRead !== undefined ? { isRead: query.isRead } : {}),
            ...(query.type ? { type: query.type } : {}),
        };
        const skip = (query.page - 1) * query.limit;
        const [notifications, total, unreadCount] = await Promise.all([
            prisma_1.prisma.notification.findMany({
                where,
                skip,
                take: query.limit,
                orderBy: { createdAt: 'desc' },
            }),
            prisma_1.prisma.notification.count({ where }),
            prisma_1.prisma.notification.count({ where: { userId, isRead: false } }),
        ]);
        res.json({
            success: true,
            data: {
                data: notifications,
                total,
                page: query.page,
                limit: query.limit,
                totalPages: Math.ceil(total / query.limit),
                unreadCount,
            },
        });
    }
    catch (err) {
        next(err);
    }
};
exports.listNotifications = listNotifications;
const markAsRead = async (req, res, next) => {
    try {
        const id = req.params['id'];
        const { userId } = req.user;
        const notification = await prisma_1.prisma.notification.findFirst({ where: { id, userId } });
        if (!notification) {
            res.status(404).json({ success: false, error: 'Notification not found' });
            return;
        }
        const updated = await prisma_1.prisma.notification.update({
            where: { id },
            data: { isRead: true, readAt: new Date() },
        });
        res.json({ success: true, data: updated });
    }
    catch (err) {
        next(err);
    }
};
exports.markAsRead = markAsRead;
const markAllAsRead = async (req, res, next) => {
    try {
        const { userId } = req.user;
        const { count } = await prisma_1.prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true, readAt: new Date() },
        });
        res.json({ success: true, message: `${count} notification(s) marked as read` });
    }
    catch (err) {
        next(err);
    }
};
exports.markAllAsRead = markAllAsRead;
//# sourceMappingURL=notification.controller.js.map