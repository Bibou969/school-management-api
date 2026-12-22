
import { Request, Response } from 'express';
import { db } from '../config/db';
import {
  sendError,
  sendPaginated,
  sendSuccess,
} from '../utils/response';

interface StudentRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  enrolled_at: string | null;
  created_at: string;
}

// LISTE DES ÉTUDIANTS
export function listStudents(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page || 1));
  const perPage = Math.min(
    100,
    Math.max(1, Number(req.query.per_page || 10))
  );

  const offset = (page - 1) * perPage;

  const totalRow = db
    .prepare('SELECT COUNT(*) as total FROM students')
    .get() as { total: number };

  const rows = db
    .prepare(
      'SELECT * FROM students ORDER BY id DESC LIMIT ? OFFSET ?'
    )
    .all(perPage, offset);

  return sendPaginated(res, rows, {
    total: totalRow.total,
    current_page: page,
    last_page: Math.max(
      1,
      Math.ceil(totalRow.total / perPage)
    ),
    per_page: perPage,
  });
}

// AFFICHER UN ÉTUDIANT
export function getStudent(req: Request, res: Response) {
  const id = Number(req.params.id);

  const row = db
    .prepare('SELECT * FROM students WHERE id = ?')
    .get(id);

  if (!row) {
    return sendError(res, 'Étudiant introuvable', 404);
  }

  return sendSuccess(res, row);
}

// CRÉER UN ÉTUDIANT
export function createStudent(req: Request, res: Response) {
  const {
    name,
    email,
    phone = null,
  } = req.body as {
    name: string;
    email: string;
    phone?: string | null;
  };

  try {
    const info = db
      .prepare(
        `INSERT INTO students (name, email, phone)
         VALUES (?, ?, ?)`
      )
      .run(name, email, phone);

    const created = db
      .prepare('SELECT * FROM students WHERE id = ?')
      .get(info.lastInsertRowid);

    return sendSuccess(
      res,
      created,
      'Étudiant créé',
      201
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';

    if (msg.includes('UNIQUE')) {
      return sendError(res, 'Email déjà utilisé', 409);
    }

    console.error('Erreur création étudiant :', err);

    return sendError(
      res,
      'Erreur création étudiant',
      400
    );
  }
}

// MODIFIER UN ÉTUDIANT
export function updateStudent(req: Request, res: Response) {
  const id = Number(req.params.id);

  const existing = db
    .prepare('SELECT * FROM students WHERE id = ?')
    .get(id) as StudentRow | undefined;

  if (!existing) {
    return sendError(res, 'Étudiant introuvable', 404);
  }

  const name = req.body.name ?? existing.name;
  const email = req.body.email ?? existing.email;
  const phone =
    req.body.phone !== undefined
      ? req.body.phone
      : existing.phone;

  try {
    db.prepare(
      `UPDATE students
       SET name = ?, email = ?, phone = ?
       WHERE id = ?`
    ).run(name, email, phone, id);

    const updated = db
      .prepare('SELECT * FROM students WHERE id = ?')
      .get(id);

    return sendSuccess(
      res,
      updated,
      'Étudiant mis à jour'
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';

    if (msg.includes('UNIQUE')) {
      return sendError(res, 'Email déjà utilisé', 409);
    }

    console.error('Erreur mise à jour étudiant :', err);

    return sendError(
      res,
      'Erreur mise à jour étudiant',
      400
    );
  }
}

// SUPPRIMER UN ÉTUDIANT
export function deleteStudent(req: Request, res: Response) {
  const id = Number(req.params.id);

  const info = db
    .prepare('DELETE FROM students WHERE id = ?')
    .run(id);

  if (info.changes === 0) {
    return sendError(res, 'Étudiant introuvable', 404);
  }

  return sendSuccess(
    res,
    null,
    'Étudiant supprimé'
  );
}
