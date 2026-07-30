import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export function validate(schema: ZodSchema, source: 'body' | 'query' | 'params' = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const data =
      source === 'body' ? req.body : source === 'query' ? req.query : req.params;
    const result = schema.safeParse(data);
    if (!result.success) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        data: result.error.flatten().fieldErrors,
      });
      return;
    }
    if (source === 'body') {
      req.body = result.data as Record<string, unknown>;
    } else if (source === 'query') {
      req.query = result.data as Record<string, string>;
    }
    next();
  };
}
