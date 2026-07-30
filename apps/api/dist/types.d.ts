import type { Role } from '@prisma/client';
export interface JWTPayload {
    userId: string;
    orgId: string;
    branchId?: string;
    role: Role;
    iat?: number;
    exp?: number;
}
export type { Role };
//# sourceMappingURL=types.d.ts.map