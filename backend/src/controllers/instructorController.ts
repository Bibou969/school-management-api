import { Request, Response } from 'express';
import { db } from '../config/db';
import { sendError, sendPaginated, sendSuccess } from '../utils/response';

export function listInstructors(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page || 1));
  const perPage = Math.min(100, Math.max(1, Number(req.query.per_page || 10)));
  const offset = (page - 1) * perPage;

  const totalRow = db.prepare('SELECT COUNT(*) as total FROM instructors').get() as { total: number };
  const rows = db
    .prepare('SELECT * FROM instructors ORDER BY id DESC LIMIT ? OFFSET ?')
    .all(perPage, offset);

  return sendPaginated(res, rows, {
    total: totalRow.total,
    current_page: page,
    last_page: Math.max(1, Math.ceil(totalRow.total / perPage)),
    per_page: perPage,
  });
}

export function getInstructor(req: Request, res: Response) {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM instructors WHERE id = ?').get(id);
  if (!row) return sendError(res, 'Formateur introuvable', 404);
  return sendSuccess(res, row);
}

export function createInstructor(req: Request, res: Response) {
  const { name, email, specialty } = req.body;
  try {
    const info = db
      .prepare('INSERT INTO instructors (name, email, specialty) VALUES (?, ?, ?)')
      .run(name, email, specialty);
    const created = db.prepare('SELECT * FROM instructors WHERE id = ?').get(info.lastInsertRowid);
    return sendSuccess(res, created, 'Formateur créé', 201);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('UNIQUE')) return sendError(res, 'Email déjà utilisé', 409);
    return sendError(res, 'Erreur création formateur', 400);
  }
}

export function updateInstructor(req: Request, res: Response) {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM instructors WHERE id = ?').get(id) as
    | { name: string; email: string; specialty: string }
    | undefined;
  if (!existing) return sendError(res, 'Formateur introuvable', 404);

  const name = req.body.name ?? existing.name;
  const email = req.body.email ?? existing.email;
  const specialty = req.body.specialty ?? existing.specialty;

  try {
    db.prepare('UPDATE instructors SET name = ?, email = ?, specialty = ? WHERE id = ?').run(
      name,
      email,
      specialty,
      id
    );
    const updated = db.prepare('SELECT * FROM instructors WHERE id = ?').get(id);
    return sendSuccess(res, updated, 'Formateur mis à jour');
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('UNIQUE')) return sendError(res, 'Email déjà utilisé', 409);
    return sendError(res, 'Erreur mise à jour formateur', 400);
  }
}

export function deleteInstructor(req: Request, res: Response) {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM instructors WHERE id = ?').run(id);
  if (info.changes === 0) return sendError(res, 'Formateur introuvable', 404);
  return sendSuccess(res, null, 'Formateur supprimé');
}