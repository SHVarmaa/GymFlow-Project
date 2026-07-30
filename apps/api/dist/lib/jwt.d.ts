import type { JWTPayload } from '../types';
export declare function signAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string;
export declare function signRefreshToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string;
export declare function verifyAccessToken(token: string): JWTPayload;
export declare function verifyRefreshToken(token: string): JWTPayload;
export declare function signResetToken(userId: string): string;
export declare function verifyResetToken(token: string): {
    userId: string;
    purpose: string;
};
export declare function hashToken(token: string): string;
export declare function refreshTokenExpiry(): Date;
//# sourceMappingURL=jwt.d.ts.map