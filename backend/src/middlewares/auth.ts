import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { sendError } from '../utils/response';

export interface AuthRequest extends Request {
  user?: { id: number; email: string; name: string };
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return sendError(res, 'Token Bearer manquant ou invalide', 401);
  }

  const token = header.slice(7).trim();
  try {
    const payload = jwt.verify(token, env.jwtSecret) as {
      id: number;
      email: string;
      name: string;
    };
    req.user = payload;
    next();
  } catch {
    return sendError(res, 'Token invalide ou expiré', 401);
  }
}