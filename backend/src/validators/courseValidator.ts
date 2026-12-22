import { z } from 'zod';

export const createCourseSchema = z.object({
  body: z.object({
    title: z.string().min(1),
    description: z.string().optional().nullable(),
    price: z.coerce.number().nonnegative(),
    duration_hours: z.coerce.number().int().positive(),
    instructor_id: z.coerce.number().int().positive(),
  }),
});

export const updateCourseSchema = z.object({
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional().nullable(),
    price: z.coerce.number().nonnegative().optional(),
    duration_hours: z.coerce.number().int().positive().optional(),
    instructor_id: z.coerce.number().int().positive().optional(),
  }),
});