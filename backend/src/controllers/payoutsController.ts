import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { createMestaBeneficiary, createMestaPayout } from '../services/mestaService';

const prisma = new PrismaClient();

// Get all beneficiaries for the logged-in user's organization
export const getBeneficiaries = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const user = req.user;
        const organization = await prisma.organization.findUnique({ where: { userId: user.id } });

        if (!organization) {
            return res.status(404).json({ message: 'Organization not found' });
        }

        const beneficiaries = await prisma.beneficiary.findMany({
            where: { organizationId: organization.id },
            orderBy: { createdAt: 'desc' }
        });

        res.json(beneficiaries);
    } catch (error) {
        console.error('Get Beneficiaries Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create a new beneficiary
export const createBeneficiary = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const user = req.user;
        const { name, email, currency, accountDetails } = req.body;

        const organization = await prisma.organization.findUnique({ where: { userId: user.id } });
        if (!organization) return res.status(404).json({ message: 'Organization not found' });

        // 1. Create in Mesta (or mock)
        const mestaBen = await createMestaBeneficiary({ name, email, currency, accountDetails });

        // 2. Save to DB
        const beneficiary = await prisma.beneficiary.create({
            data: {
                organizationId: organization.id,
                name,
                email,
                currency,
                accountDetails: JSON.stringify(accountDetails), // stored as string for SQLite
                mestaBeneficiaryId: mestaBen.id,
            },
        });

        res.status(201).json(beneficiary);
    } catch (error) {
        console.error('Create Beneficiary Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all payouts
// Get all payouts (External + Internal SENT + Internal RECEIVED)
export const getAllPayouts = async (req: any, res: Response) => {
    try {
        const userId = req.user.id;

        // Find organization first (for external payouts)
        const org = await prisma.organization.findUnique({ where: { userId } });

        const payouts = await prisma.payout.findMany({
            where: {
                OR: [
                    // External Payouts from my Org
                    { organizationId: org?.id },
                    // Internal Sent
                    { senderId: userId },
                    // Internal Received
                    { receiverId: userId }
                ]
            },
            include: {
                beneficiary: true, // For external
                sender: { select: { name: true, email: true } }, // For internal
                receiver: { select: { name: true, email: true } } // For internal
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(payouts);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching payouts', error });
    }
};

// Initiate Payout
export const createPayout = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const user = req.user;
        const { beneficiaryId, amount, currency, description } = req.body;

        const organization = await prisma.organization.findUnique({ where: { userId: user.id } });
        if (!organization) return res.status(404).json({ message: 'Organization not found' });

        const beneficiary = await prisma.beneficiary.findUnique({ where: { id: beneficiaryId } });
        if (!beneficiary) return res.status(404).json({ message: 'Beneficiary not found' });

        // 1. Initiate in Mesta
        const mestaOrder = await createMestaPayout({
            beneficiaryId: beneficiary.mestaBeneficiaryId,
            amount,
            currency,
            description
        });

        // 2. Save to DB
        // 2. Save to DB and Update Balance
        const payout = await prisma.$transaction(async (tx) => {
            // Check balance
            const org = await tx.organization.findUnique({ where: { id: organization.id } });
            if (!org || org.balance < amount) {
                throw new Error('Insufficient funds');
            }

            // Deduct Balance
            await tx.organization.update({
                where: { id: organization.id },
                data: { balance: { decrement: amount } }
            });

            return await tx.payout.create({
                data: {
                    organizationId: organization.id,
                    beneficiaryId: beneficiary.id,
                    amount,
                    currency,
                    status: 'PENDING',
                    mestaPayoutId: mestaOrder.id,
                    description,
                },
            });
        });

        res.status(201).json(payout);
    } catch (error) {
        console.error('Create Payout Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
