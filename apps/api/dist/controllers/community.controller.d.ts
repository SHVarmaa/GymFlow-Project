import { Request, Response, NextFunction } from 'express';
export declare const listPosts: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const createPost: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const deletePost: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const likePost: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const unlikePost: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const createComment: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const listComments: (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=community.controller.d.ts.map