import { Request, Response, NextFunction } from 'express';
export declare const listPlans: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const createPlan: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const updatePlan: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const deletePlan: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const subscribeMember: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const updateSubscriptionStatus: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getMemberActiveSubscription: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getExpiringSoon: (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=subscription.controller.d.ts.map