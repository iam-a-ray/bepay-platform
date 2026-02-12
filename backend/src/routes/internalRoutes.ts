import express from 'express';
import { authenticate } from '../middleware/authMiddleware';
import { updateBankingDetails, internalTransfer } from '../controllers/internalController';

const router = express.Router();

router.put('/banking', authenticate, updateBankingDetails);
router.post('/transfer', authenticate, internalTransfer);

export default router;
