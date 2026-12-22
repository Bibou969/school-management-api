
import { Router } from 'express';
import {
  createInstructor,
  deleteInstructor,
  getInstructor,
  listInstructors,
  updateInstructor,
} from '../controllers/instructorController';

import { requireAuth } from '../middlewares/auth';
import { validate } from '../middlewares/validate';

import {
  createInstructorSchema,
  updateInstructorSchema,
} from '../validators/instructorValidator';

const router = Router();

// Routes publiques
router.get('/', listInstructors);
router.get('/:id', getInstructor);

// Routes protégées
router.post(
  '/',
  requireAuth,
  validate(createInstructorSchema),
  createInstructor
);

router.put(
  '/:id',
  requireAuth,
  validate(updateInstructorSchema),
  updateInstructor
);

router.delete('/:id', requireAuth, deleteInstructor);

export default router;
