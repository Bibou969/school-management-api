
import { z } from 'zod';

export const createStudentSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Le nom est obligatoire'),
    email: z.string().email('Adresse email invalide'),
    phone: z.string().optional().nullable(),
  }),
});

export const updateStudentSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
  body: z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    phone: z.string().optional().nullable(),
  }),
});
