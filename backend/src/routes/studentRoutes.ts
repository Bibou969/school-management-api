import { Router } from 'express';
import {
  createStudent,
  deleteStudent,
  getStudent,
  listStudents,
  updateStudent,
} from '../controllers/studentController';
import { requireAuth } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { createStudentSchema, updateStudentSchema } from '../validators/studentValidator';

const router = Router();

router.use(requireAuth);

router.get('/', listStudents);
router.get('/:id', getStudent);
router.post('/', validate(createStudentSchema), createStudent);
router.put('/:id', validate(updateStudentSchema), updateStudent);
router.delete('/:id', deleteStudent);

export default router;