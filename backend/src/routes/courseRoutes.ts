
import { Router } from 'express';

import { summarizeCourse } from '../controllers/aiController';

import {
  createCourse,
  deleteCourse,
  getCourse,
  listCourses,
  updateCourse,
} from '../controllers/courseController';

import { requireAuth } from '../middlewares/auth';
import { validate } from '../middlewares/validate';

import {
  createCourseSchema,
  updateCourseSchema,
} from '../validators/courseValidator';

const router = Router();

// Routes publiques
router.get('/', listCourses);
router.get('/:id', getCourse);

// Routes protégées
router.post(
  '/',
  requireAuth,
  validate(createCourseSchema),
  createCourse
);

router.put(
  '/:id',
  requireAuth,
  validate(updateCourseSchema),
  updateCourse
);

router.delete('/:id', requireAuth, deleteCourse);

// Génération IA
router.post('/:id/generate', requireAuth, summarizeCourse);

export default router;
