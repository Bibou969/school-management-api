
import { Request, Response } from 'express';
import { db } from '../config/db';
import {
  CourseSummaryInput,
  generateCourseSummary,
} from '../services/aiService';
import { AppError } from '../utils/errors';
import { sendError, sendSuccess } from '../utils/response';

export async function summarizeCourse(req: Request, res: Response) {
  const id = Number(req.params.id);

  const course = db
    .prepare(
      `SELECT
        c.id,
        c.title,
        c.description,
        c.price,
        c.duration_hours,
        i.name AS instructor_name
       FROM courses c
       LEFT JOIN instructors i ON i.id = c.instructor_id
       WHERE c.id = ?`
    )
    .get(id) as CourseSummaryInput | undefined;

  if (!course) {
    return sendError(res, 'Formation introuvable', 404);
  }

  try {
    // Appel réel à Gemini
    const summary = await generateCourseSummary(course);

    // Sauvegarde du résultat dans SQLite
    db.prepare(
      'UPDATE courses SET ai_description = ? WHERE id = ?'
    ).run(summary, id);

    return sendSuccess(
      res,
      {
        course_id: id,
        title: course.title,
        ai_description: summary,
      },
      'Description générée et enregistrée avec succès'
    );
  } catch (err) {
    if (err instanceof AppError) {
      return sendError(res, err.message, err.statusCode, err.errors);
    }

    return sendError(
      res,
      'Erreur lors de la génération du résumé IA',
      500
    );
  }
}

export function getCourseDescription(req: Request, res: Response) {
  const id = Number(req.params.id);

  const course = db
    .prepare(
      'SELECT id, title, ai_description FROM courses WHERE id = ?'
    )
    .get(id) as
    | {
        id: number;
        title: string;
        ai_description: string | null;
      }
    | undefined;

  if (!course) {
    return sendError(res, 'Formation introuvable', 404);
  }

  if (!course.ai_description) {
    return sendError(
      res,
      'Aucune description IA disponible pour cette formation',
      404
    );
  }

  return sendSuccess(
    res,
    course,
    'Description IA récupérée avec succès'
  );
}
