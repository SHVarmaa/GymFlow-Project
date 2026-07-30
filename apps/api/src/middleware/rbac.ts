import { Request, Response, NextFunction } from 'express';
import type { Role } from '@prisma/client';

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ success: false, error: 'Insufficient permissions' });
      return;
    }
    next();
  };
}

export function requireBranchAccess() {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { role, branchId } = req.user;

    if (role === 'SUPER_ADMIN' || role === 'ORG_ADMIN') {
      next();
      return;
    }

    const requestedBranchId =
      (req.params['branchId'] as string | undefined) ??
      (req.query['branchId'] as string | undefined) ??
      (req.body?.branchId as string | undefined);

    if (!requestedBranchId || requestedBranchId !== branchId) {
      res.status(403).json({ success: false, error: 'Branch access denied' });
      return;
    }
    next();
  };
}
