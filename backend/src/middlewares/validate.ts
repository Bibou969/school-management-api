import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { sendError } from '../utils/response';

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const errors: Record<string, string[]> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.slice(1).join('.') || issue.path.join('.') || 'body';
        errors[key] = errors[key] || [];
        errors[key].push(issue.message);
      }
      return sendError(res, 'Validation échouée', 422, errors);
    }

    next();
  };
}