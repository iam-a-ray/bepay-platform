import express from 'express';
import { handleMestaWebhook } from '../controllers/webhookController';

const router = express.Router();

router.post('/', handleMestaWebhook);

export default router;
