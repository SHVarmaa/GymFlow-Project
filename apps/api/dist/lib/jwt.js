"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAccessToken = signAccessToken;
exports.signRefreshToken = signRefreshToken;
exports.verifyAccessToken = verifyAccessToken;
exports.verifyRefreshToken = verifyRefreshToken;
exports.signResetToken = signResetToken;
exports.verifyResetToken = verifyResetToken;
exports.hashToken = hashToken;
exports.refreshTokenExpiry = refreshTokenExpiry;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET ?? 'gymflow-access-secret-change-in-production';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET ?? 'gymflow-refresh-secret-change-in-production';
const RESET_SECRET = process.env.JWT_RESET_SECRET ?? 'gymflow-reset-secret-change-in-production';
function signAccessToken(payload) {
    return jsonwebtoken_1.default.sign(payload, ACCESS_SECRET, { expiresIn: '15m' });
}
function signRefreshToken(payload) {
    return jsonwebtoken_1.default.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });
}
function verifyAccessToken(token) {
    return jsonwebtoken_1.default.verify(token, ACCESS_SECRET);
}
function verifyRefreshToken(token) {
    return jsonwebtoken_1.default.verify(token, REFRESH_SECRET);
}
function signResetToken(userId) {
    return jsonwebtoken_1.default.sign({ userId, purpose: 'password_reset' }, RESET_SECRET, { expiresIn: '1h' });
}
function verifyResetToken(token) {
    return jsonwebtoken_1.default.verify(token, RESET_SECRET);
}
function hashToken(token) {
    return crypto_1.default.createHash('sha256').update(token).digest('hex');
}
function refreshTokenExpiry() {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d;
}
//# sourceMappingURL=jwt.js.map