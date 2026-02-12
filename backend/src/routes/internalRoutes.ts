import express from 'express';
import { authenticate } from '../middleware/authMiddleware';
import { updateBankingDetails, internalTransfer, deposit } from '../controllers/internalController';

const router = express.Router();

router.put('/banking', authenticate, updateBankingDetails);
router.post('/transfer', authenticate, internalTransfer);
router.post('/deposit', authenticate, deposit);

export default router;
