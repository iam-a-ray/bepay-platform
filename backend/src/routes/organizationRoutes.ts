import express from 'express';
import { getOrganization, updateOrganization, submitKyc } from '../controllers/organizationController';
import { authenticate } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', authenticate, getOrganization);
router.put('/', authenticate, updateOrganization);
router.post('/kyc', authenticate, submitKyc);

export default router;
