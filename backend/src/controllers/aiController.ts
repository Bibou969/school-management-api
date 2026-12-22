import { Request, Response } from 'express';
import { db } from '../config/db';
import { CourseSummaryInput, generateCourseSummary } from '../services/aiService';
import { AppError } from '../utils/errors';
import { sendError, sendSuccess } from '../utils/response';

export async function summarizeCourse(req: Request, res: Response) {
  const id = Number(req.params.id);
  const course = db
    .prepare(
      `SELECT c.id, c.title, c.description, c.price, c.duration_hours, i.name AS instructor_name
       FROM courses c
       LEFT JOIN instructors i ON i.id = c.instructor_id
       WHERE c.id = ?`
    )
    .get(id) as CourseSummaryInput | undefined;

  if (!course) {
    return sendError(res, 'Formation introuvable', 404);
  }

  try {
    const summary = await generateCourseSummary(course);
    return sendSuccess(
      res,
      {
        course_id: course.id,
        title: course.title,
        summary,
      },
      'Résumé généré'
    );
  } catch (err) {
    if (err instanceof AppError) {
      return sendError(res, err.message, err.statusCode, err.errors);
    }
    return sendError(res, 'Erreur lors de la génération du résumé IA', 500);
  }
}