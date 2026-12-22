import { Response } from 'express';

export interface PaginationMeta {
  total: number;
  current_page: number;
  last_page: number;
  per_page: number;
}

export function sendSuccess(
  res: Response,
  data: unknown = null,
  message = 'OK',
  status = 200
) {
  return res.status(status).json({
    success: true,
    data,
    message,
  });
}

export function sendPaginated(
  res: Response,
  data: unknown[],
  meta: PaginationMeta,
  message = 'OK'
) {
  return res.status(200).json({
    success: true,
    data,
    meta,
    message,
  });
}

export function sendError(
  res: Response,
  message: string,
  status: number,
  errors?: unknown
) {
  const payload: Record<string, unknown> = {
    success: false,
    data: null,
    message,
  };

  if (errors !== undefined) {
    payload.errors = errors;
  }

  return res.status(status).json(payload);
}