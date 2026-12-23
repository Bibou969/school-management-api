
import { Request, Response } from 'express';
import { db } from '../config/db';
import {
  sendError,
  sendPaginated,
  sendSuccess,
} from '../utils/response';

export function listCourses(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page || 1));
  const perPage = Math.min(
    100,
    Math.max(1, Number(req.query.per_page || 15))
  );

  const offset = (page - 1) * perPage;

  const totalRow = db
    .prepare('SELECT COUNT(*) as total FROM courses')
    .get() as { total: number };

  const rows = db
    .prepare(
      `SELECT
        c.*,
        i.name AS instructor_name,
        (
          SELECT COUNT(*)
          FROM enrollments e
          WHERE e.course_id = c.id
        ) AS enrollments_count
       FROM courses c
       LEFT JOIN instructors i ON i.id = c.instructor_id
       ORDER BY c.id DESC
       LIMIT ? OFFSET ?`
    )
    .all(perPage, offset);

  return sendPaginated(res, rows, {
    total: totalRow.total,
    current_page: page,
    last_page: Math.max(1, Math.ceil(totalRow.total / perPage)),
    per_page: perPage,
  });
}

export function getCourse(req: Request, res: Response) {
  const id = Number(req.params.id);

  const row = db
    .prepare(
      `SELECT
        c.*,
        i.name AS instructor_name,
        (
          SELECT COUNT(*)
          FROM enrollments e
          WHERE e.course_id = c.id
        ) AS enrollments_count
       FROM courses c
       LEFT JOIN instructors i ON i.id = c.instructor_id
       WHERE c.id = ?`
    )
    .get(id);

  if (!row) {
    return sendError(res, 'Formation introuvable', 404);
  }

  return sendSuccess(res, row);
}

export function createCourse(req: Request, res: Response) {
  const {
    title,
    description = null,
    price,
    duration_hours,
    instructor_id,
  } = req.body;

  const instructor = db
    .prepare('SELECT id FROM instructors WHERE id = ?')
    .get(instructor_id);

  if (!instructor) {
    return sendError(res, 'Formateur introuvable', 404);
  }

  const info = db
    .prepare(
      `INSERT INTO courses
       (title, description, price, duration_hours, instructor_id)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(title, description, price, duration_hours, instructor_id);

  const created = db
    .prepare('SELECT * FROM courses WHERE id = ?')
    .get(info.lastInsertRowid);

  return sendSuccess(res, created, 'Formation créée', 201);
}

export function updateCourse(req: Request, res: Response) {
  const id = Number(req.params.id);

  const existing = db
    .prepare('SELECT * FROM courses WHERE id = ?')
    .get(id) as
    | {
        title: string;
        description: string | null;
        price: number;
        duration_hours: number;
        instructor_id: number;
      }
    | undefined;

  if (!existing) {
    return sendError(res, 'Formation introuvable', 404);
  }

  const instructor_id =
    req.body.instructor_id ?? existing.instructor_id;

  const instructor = db
    .prepare('SELECT id FROM instructors WHERE id = ?')
    .get(instructor_id);

  if (!instructor) {
    return sendError(res, 'Formateur introuvable', 404);
  }

  const title = req.body.title ?? existing.title;

  const description =
    req.body.description !== undefined
      ? req.body.description
      : existing.description;

  const price = req.body.price ?? existing.price;

  const duration_hours =
    req.body.duration_hours ?? existing.duration_hours;

  db.prepare(
    `UPDATE courses
     SET title = ?,
         description = ?,
         price = ?,
         duration_hours = ?,
         instructor_id = ?
     WHERE id = ?`
  ).run(
    title,
    description,
    price,
    duration_hours,
    instructor_id,
    id
  );

  const updated = db
    .prepare('SELECT * FROM courses WHERE id = ?')
    .get(id);

  return sendSuccess(res, updated, 'Formation mise à jour');
}

export function deleteCourse(req: Request, res: Response) {
  const id = Number(req.params.id);

  const info = db
    .prepare('DELETE FROM courses WHERE id = ?')
    .run(id);

  if (info.changes === 0) {
    return sendError(res, 'Formation introuvable', 404);
  }

  return sendSuccess(res, null, 'Formation supprimée');
}
