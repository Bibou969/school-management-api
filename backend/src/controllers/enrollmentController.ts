
import { Request, Response } from 'express';
import { db } from '../config/db';
import {
  sendError,
  sendPaginated,
  sendSuccess,
} from '../utils/response';

// ==========================================
// LISTE DES INSCRIPTIONS
// GET /api/v1/enrollments
// ==========================================
export function listEnrollments(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const perPage = Math.min(
    100,
    Math.max(1, Number(req.query.per_page) || 15)
  );

  const offset = (page - 1) * perPage;

  const conditions: string[] = [];
  const params: unknown[] = [];

  // Filtre par statut
  if (req.query.status) {
    conditions.push('e.status = ?');
    params.push(req.query.status);
  }

  // Filtre par statut de paiement
  if (req.query.payment_status) {
    conditions.push('e.payment_status = ?');
    params.push(req.query.payment_status);
  }

  const where = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM enrollments e ${where}`)
    .get(...params) as { total: number };

  const rows = db
    .prepare(
      `SELECT
        e.*,
        s.name AS student_name,
        s.email AS student_email,
        c.title AS course_title,
        c.price AS course_price
       FROM enrollments e
       JOIN students s ON s.id = e.student_id
       JOIN courses c ON c.id = e.course_id
       ${where}
       ORDER BY e.id DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, perPage, offset);

  return sendPaginated(res, rows, {
    total: totalRow.total,
    current_page: page,
    last_page: Math.max(1, Math.ceil(totalRow.total / perPage)),
    per_page: perPage,
  });
}

// ==========================================
// DÉTAIL D'UNE INSCRIPTION
// GET /api/v1/enrollments/:id
// ==========================================
export function getEnrollment(req: Request, res: Response) {
  const id = Number(req.params.id);

  const enrollment = db
    .prepare(
      `SELECT
        e.*,
        s.name AS student_name,
        s.email AS student_email,
        c.title AS course_title,
        c.price AS course_price
       FROM enrollments e
       JOIN students s ON s.id = e.student_id
       JOIN courses c ON c.id = e.course_id
       WHERE e.id = ?`
    )
    .get(id);

  if (!enrollment) {
    return sendError(res, 'Inscription introuvable', 404);
  }

  return sendSuccess(res, enrollment);
}

// ==========================================
// CRÉER UNE INSCRIPTION
// POST /api/v1/enrollments
// ==========================================
export function createEnrollment(req: Request, res: Response) {
  const {
    student_id,
    course_id,
    status = 'pending',
    payment_status = 'unpaid',
  } = req.body;

  // Vérifier l'étudiant
  const student = db
    .prepare('SELECT id FROM students WHERE id = ?')
    .get(student_id);

  if (!student) {
    return sendError(res, 'Étudiant introuvable', 404);
  }

  // Vérifier le cours
  const course = db
    .prepare('SELECT id FROM courses WHERE id = ?')
    .get(course_id);

  if (!course) {
    return sendError(res, 'Cours introuvable', 404);
  }

  // Vérifier le doublon
  const existing = db
    .prepare(
      'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?'
    )
    .get(student_id, course_id);

  if (existing) {
    return sendError(
      res,
      'Cet étudiant est déjà inscrit à ce cours',
      409
    );
  }

  try {
    const info = db
      .prepare(
        `INSERT INTO enrollments
          (student_id, course_id, status, payment_status)
         VALUES (?, ?, ?, ?)`
      )
      .run(student_id, course_id, status, payment_status);

    const created = db
      .prepare('SELECT * FROM enrollments WHERE id = ?')
      .get(info.lastInsertRowid);

    return sendSuccess(
      res,
      created,
      'Inscription créée avec succès',
      201
    );
  } catch (error: unknown) {
    console.error(error);

    return sendError(
      res,
      'Erreur lors de la création de l’inscription',
      500
    );
  }
}

// ==========================================
// TERMINER UNE INSCRIPTION
// PATCH /api/v1/enrollments/:id/complete
// ==========================================
export function completeEnrollment(req: Request, res: Response) {
  const id = Number(req.params.id);

  const existing = db
    .prepare('SELECT id FROM enrollments WHERE id = ?')
    .get(id);

  if (!existing) {
    return sendError(res, 'Inscription introuvable', 404);
  }

  db.prepare(
    `UPDATE enrollments
     SET status = 'completed'
     WHERE id = ?`
  ).run(id);

  const updated = db
    .prepare('SELECT * FROM enrollments WHERE id = ?')
    .get(id);

  return sendSuccess(
    res,
    updated,
    'Inscription terminée avec succès'
  );
}

// ==========================================
// MODIFIER UNE INSCRIPTION (OPTIONNEL)
// PUT /api/v1/enrollments/:id
// ==========================================
export function updateEnrollment(req: Request, res: Response) {
  const id = Number(req.params.id);

  const existing = db
    .prepare('SELECT id FROM enrollments WHERE id = ?')
    .get(id);

  if (!existing) {
    return sendError(res, 'Inscription introuvable', 404);
  }

  const {
    status,
    payment_status,
  } = req.body as {
    status?: string;
    payment_status?: string;
  };

  const allowedStatus = ['pending', 'active', 'completed'];
  const allowedPayment = ['unpaid', 'paid'];

  if (status !== undefined && !allowedStatus.includes(status)) {
    return sendError(res, 'Statut invalide', 422);
  }

  if (
    payment_status !== undefined &&
    !allowedPayment.includes(payment_status)
  ) {
    return sendError(res, 'Statut de paiement invalide', 422);
  }

  if (status === undefined && payment_status === undefined) {
    return sendError(res, 'Aucune donnée à modifier', 422);
  }

  if (status !== undefined) {
    db.prepare(
      'UPDATE enrollments SET status = ? WHERE id = ?'
    ).run(status, id);
  }

  if (payment_status !== undefined) {
    db.prepare(
      'UPDATE enrollments SET payment_status = ? WHERE id = ?'
    ).run(payment_status, id);
  }

  const updated = db
    .prepare('SELECT * FROM enrollments WHERE id = ?')
    .get(id);

  return sendSuccess(res, updated, 'Inscription mise à jour');
}

// ==========================================
// SUPPRIMER UNE INSCRIPTION (OPTIONNEL)
// DELETE /api/v1/enrollments/:id
// ==========================================
export function deleteEnrollment(req: Request, res: Response) {
  const id = Number(req.params.id);

  const info = db
    .prepare('DELETE FROM enrollments WHERE id = ?')
    .run(id);

  if (info.changes === 0) {
    return sendError(res, 'Inscription introuvable', 404);
  }

  return sendSuccess(res, null, 'Inscription supprimée');
}
