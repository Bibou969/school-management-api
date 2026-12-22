
import { Router } from 'express';

import {
  createEnrollment,
  listEnrollments,
  getEnrollment,
  completeEnrollment,
} from '../controllers/enrollmentController';

import { requireAuth } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createEnrollmentSchema } from '../validators/enrollmentValidator';

const router = Router();

router.use(requireAuth);

// Liste des inscriptions
router.get('/', listEnrollments);

// Détail d'une inscription
router.get('/:id', getEnrollment);

// Créer une inscription
router.post(
  '/',
  validate(createEnrollmentSchema),
  createEnrollment
);

// Terminer une inscription
router.patch('/:id/complete', completeEnrollment);

export default router;
