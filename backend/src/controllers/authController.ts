import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../config/db';
import { env } from '../config/env';
import { sendError, sendSuccess } from '../utils/response';

interface UserRow {
  id: number;
  name: string;
  email: string;
  password: string;
}

export function login(req: Request, res: Response) {
  const { email, password } = req.body as { email: string; password: string };

  const user = db
    .prepare('SELECT id, name, email, password FROM users WHERE email = ?')
    .get(email) as UserRow | undefined;

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return sendError(res, 'Identifiants invalides', 401);
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    env.jwtSecret,
    { expiresIn: '24h' }
  );

  return sendSuccess(
    res,
    {
      token,
      user: { id: user.id, name: user.name, email: user.email },
    },
    'Connexion réussie',
    200
  );
}