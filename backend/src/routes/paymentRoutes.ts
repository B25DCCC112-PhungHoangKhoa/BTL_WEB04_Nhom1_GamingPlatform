import { Router } from 'express';
import { handleSepayPaymentWebhook } from '../controllers/paymentController.js';

const router = Router();

router.post('/hooks/sepay-payment', handleSepayPaymentWebhook);

export default router;
