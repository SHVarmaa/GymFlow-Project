import { Request, Response, NextFunction } from 'express';
export declare const checkIn: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const checkOut: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getToday: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getMemberHistory: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getStats: (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=attendance.controller.d.ts.map