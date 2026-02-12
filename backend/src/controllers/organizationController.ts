import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

export const getOrganization = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const user = req.user;
        const organization = await prisma.organization.findUnique({
            where: { userId: user.id },
            include: {
                user: { select: { email: true, name: true } }
            }
        });

        if (!organization) {
            return res.status(404).json({ message: 'Organization not found' });
        }

        res.json(organization);
    } catch (error) {
        console.error('Get Organization Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const updateOrganization = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const user = req.user;
        const { name, mestaOrgId } = req.body;

        const organization = await prisma.organization.update({
            where: { userId: user.id },
            data: {
                name,
                mestaOrgId,
            },
        });

        res.json(organization);
    } catch (error) {
        console.error('Update Organization Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const submitKyc = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const user = req.user;
        // In a real app, this would handle file uploads or data sent to Mesta
        const { documentType, documentNumber } = req.body;

        const kycData = JSON.stringify({ documentType, documentNumber, submittedAt: new Date() });

        const organization = await prisma.organization.update({
            where: { userId: user.id },
            data: {
                kycStatus: 'VERIFIED', // Auto-verify for sandbox/demo purposes
                kycData: kycData, // Storing as string for SQLite compatibility
            },
        });

        res.json({ message: 'KYC Submitted and Verified', organization });
    } catch (error) {
        console.error('KYC Submit Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
