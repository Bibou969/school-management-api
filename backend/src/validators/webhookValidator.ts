import { z } from 'zod';

export const paymentWebhookSchema = z.object({
  body: z.object({
    event: z.string().min(1),
    enrollment_id: z.coerce.number().int().positive(),
    status: z.enum(['paid', 'failed', 'refunded']).optional(),
  }),
});