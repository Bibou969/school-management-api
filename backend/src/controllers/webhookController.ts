import { Request, Response } from 'express';
import { processPaymentWebhook } from '../services/webhookService';
import { AppError } from '../utils/errors';
import { sendError, sendSuccess } from '../utils/response';

export function handlePaymentWebhook(req: Request, res: Response) {
  try {
    const body = Buffer.isBuffer(req.body)
      ? JSON.parse(req.body.toString('utf8'))
      : req.body;

    const updated = processPaymentWebhook(body);
    return sendSuccess(res, updated, 'Webhook traité');
  } catch (err) {
    if (err instanceof AppError) {
      return sendError(res, err.message, err.statusCode, err.errors);
    }
    return sendError(res, 'Payload webhook invalide', 400);
  }
}