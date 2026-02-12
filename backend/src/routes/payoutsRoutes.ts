import express from 'express';
import { getAllPayouts, createPayout, getBeneficiaries, createBeneficiary } from '../controllers/payoutsController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

// Beneficiaries
router.get('/beneficiaries', authenticate, getBeneficiaries);
router.post('/beneficiaries', authenticate, createBeneficiary);

// Routes
router.get('/', authenticate, getAllPayouts);
router.post('/', authenticate, createPayout);

export default router;
