import { Router } from 'express';
import { handlePaymentWebhook } from '../controllers/webhookController';
import { verifyWebhookSignature } from '../middlewares/webhookAuth';

const router = Router();

router.post('/payment', verifyWebhookSignature, handlePaymentWebhook);

export default router;