"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
function errorHandler(err, _req, res, _next) {
    if (err instanceof zod_1.ZodError) {
        res.status(400).json({
            success: false,
            error: 'Validation error',
            data: err.flatten().fieldErrors,
        });
        return;
    }
    if (err instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2002') {
            res.status(409).json({ success: false, error: 'A record with that value already exists' });
            return;
        }
        if (err.code === 'P2025') {
            res.status(404).json({ success: false, error: 'Record not found' });
            return;
        }
        if (err.code === 'P2003') {
            res.status(400).json({ success: false, error: 'Referenced record does not exist' });
            return;
        }
    }
    if (err instanceof client_1.Prisma.PrismaClientValidationError) {
        res.status(400).json({ success: false, error: 'Invalid data provided' });
        return;
    }
    console.error('[Unhandled Error]', err.message, err.stack);
    res.status(500).json({ success: false, error: 'Internal server error' });
}
//# sourceMappingURL=errorHandler.js.map