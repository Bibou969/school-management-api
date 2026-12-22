
import { db } from '../config/db';
import { AppError } from '../utils/errors';

export interface PaymentWebhookPayload {
  event: string;
  enrollment_id: number;
  status?: 'paid' | 'failed' | 'refunded';
}

export function processPaymentWebhook(payload: PaymentWebhookPayload) {
  // Vérifier les données reçues
  if (
    !payload ||
    !Number.isInteger(payload.enrollment_id) ||
    payload.enrollment_id <= 0
  ) {
    throw new AppError('Données du webhook invalides', 400);
  }

  // Vérifier l'inscription
  const enrollment = db
    .prepare('SELECT id FROM enrollments WHERE id = ?')
    .get(payload.enrollment_id) as { id: number } | undefined;

  if (!enrollment) {
    throw new AppError(
      'Inscription introuvable pour ce webhook',
      404
    );
  }

  let paymentStatus: 'paid' | 'unpaid';

  // Déterminer le statut du paiement
  if (
    payload.event === 'payment.succeeded' ||
    payload.status === 'paid'
  ) {
    paymentStatus = 'paid';
  } else if (
    payload.event === 'payment.failed' ||
    payload.event === 'payment.cancelled' ||
    payload.status === 'failed' ||
    payload.status === 'refunded'
  ) {
    paymentStatus = 'unpaid';
  } else {
    throw new AppError('Événement de paiement non reconnu', 400);
  }

  // Mettre à jour uniquement le paiement
  db.prepare(
    'UPDATE enrollments SET payment_status = ? WHERE id = ?'
  ).run(paymentStatus, enrollment.id);

  // Retourner l'inscription mise à jour
  return db
    .prepare('SELECT * FROM enrollments WHERE id = ?')
    .get(enrollment.id);
}
