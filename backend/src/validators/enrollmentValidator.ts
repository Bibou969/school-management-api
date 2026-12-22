import { z } from 'zod';

export const createEnrollmentSchema = z.object({
  body: z.object({
    student_id: z.coerce.number().int().positive(),
    course_id: z.coerce.number().int().positive(),
    status: z.enum(['pending', 'paid', 'cancelled']).optional(),
  }),
});

export const updateEnrollmentSchema = z.object({
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    status: z.enum(['pending', 'paid', 'cancelled']),
  }),
});