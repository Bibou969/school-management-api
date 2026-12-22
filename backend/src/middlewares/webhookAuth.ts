
import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { sendError } from '../utils/response';

export interface RawBodyRequest extends Request {
  rawBody?: Buffer;
}

export function verifyWebhookSignature(
  req: RawBodyRequest,
  res: Response,
  next: NextFunction
) {
  const sigHeader = req.header('X-Webhook-Signature') || '';

  if (!sigHeader.startsWith('sha256=')) {
    return sendError(res, 'Signature invalide', 401);
  }

  const receivedHex = sigHeader.slice(7).trim();

  if (!/^[a-fA-F0-9]{64}$/.test(receivedHex)) {
    return sendError(res, 'Format de signature invalide', 401);
  }

  const rawPayload =
    req.rawBody ??
    (Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(JSON.stringify(req.body ?? {})));

  const expectedHex = crypto
    .createHmac('sha256', env.webhookSecret)
    .update(rawPayload)
    .digest('hex');

  const receivedBuffer = Buffer.from(receivedHex, 'hex');
  const expectedBuffer = Buffer.from(expectedHex, 'hex');

  if (!crypto.timingSafeEqual(receivedBuffer, expectedBuffer)) {
    return sendError(res, 'Signature invalide', 401);
  }

  next();
}
