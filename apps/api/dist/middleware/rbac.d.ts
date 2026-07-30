import { Request, Response, NextFunction } from 'express';
import type { Role } from '@prisma/client';
export declare function requireRole(...roles: Role[]): (req: Request, res: Response, next: NextFunction) => void;
export declare function requireBranchAccess(): (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=rbac.d.ts.map