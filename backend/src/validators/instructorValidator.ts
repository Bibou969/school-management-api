import { z } from 'zod';

export const createInstructorSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    specialty: z.string().min(1),
  }),
});

export const updateInstructorSchema = z.object({
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    specialty: z.string().min(1).optional(),
  }),
});