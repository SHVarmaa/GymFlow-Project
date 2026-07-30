import { Request, Response, NextFunction } from 'express';
import type { JWTPayload } from '../types';
declare global {
    namespace Express {
        interface Request {
            user: JWTPayload;
        }
    }
}
export declare function authenticate(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=auth.d.ts.map