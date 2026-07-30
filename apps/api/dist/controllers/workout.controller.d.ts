import { Request, Response, NextFunction } from 'express';
export declare const listTemplates: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const createTemplate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const updateTemplate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const deleteTemplate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const startSession: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const completeSession: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const listSessions: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const listExercises: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const createExercise: (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=workout.controller.d.ts.map