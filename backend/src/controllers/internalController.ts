import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Add Banking Details
export const updateBankingDetails = async (req: any, res: Response) => {
    try {
        const userId = req.user.id;
        const { accountNumber, bankName } = req.body;

        if (!accountNumber || !bankName) {
            return res.status(400).json({ message: 'Account Number and Bank Name are required' });
        }

        // Check if account number is unique
        const existing = await prisma.user.findUnique({ where: { accountNumber } });
        if (existing && existing.id !== userId) {
            return res.status(400).json({ message: 'Account Number already in use' });
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { accountNumber, bankName },
        });

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: 'Error updating banking details', error });
    }
};

// Internal Transfer
export const internalTransfer = async (req: any, res: Response) => {
    try {
        const senderId = req.user.id;
        const { receiverAccountNumber, amount, description } = req.body;
        const numAmount = Number(amount);

        if (!receiverAccountNumber || !numAmount || numAmount <= 0) {
            return res.status(400).json({ message: 'Invalid paylod' });
        }

        // 1. Check Sender KYC
        const sender = await prisma.user.findUnique({
            where: { id: senderId },
            include: { organization: true }
        });

        if (sender?.organization?.kycStatus !== 'VERIFIED') {
            return res.status(403).json({ message: 'KYC not verified. Cannot initiate transfer.' });
        }

        // 2. Find Receiver
        const receiver = await prisma.user.findUnique({
            where: { accountNumber: receiverAccountNumber }
        });

        if (!receiver) {
            return res.status(404).json({ message: 'Receiver account not found' });
        }

        if (receiver.id === senderId) {
            return res.status(400).json({ message: 'Cannot transfer to self' });
        }

        // 3. Create Transaction (In a real app, use $transaction and update balances)
        // For MVP, we just record the Payout record
        // 3. Create Transaction to update balances and record Payout
        const transfer = await prisma.$transaction(async (tx) => {
            // Check sender balance (re-fetch for safety)
            const senderOrg = await tx.organization.findUnique({ where: { userId: senderId } });
            if (!senderOrg || senderOrg.balance < numAmount) {
                throw new Error('Insufficient funds');
            }

            // Deduct from sender
            await tx.organization.update({
                where: { userId: senderId },
                data: { balance: { decrement: numAmount } }
            });

            // Add to receiver's organization (if they have one)
            // If receiver doesn't have an org, they can't hold a balance in this system simplified model.
            // Assumption: All users have an organization created at registration.
            const receiverOrg = await tx.organization.findUnique({ where: { userId: receiver.id } });
            if (receiverOrg) {
                await tx.organization.update({
                    where: { userId: receiver.id },
                    data: { balance: { increment: numAmount } }
                });
            }

            // Create Payout record
            return await tx.payout.create({
                data: {
                    amount: numAmount,
                    currency: 'USD',
                    type: 'INTERNAL',
                    status: 'COMPLETED', // Instant transfer
                    description: description || 'Internal Transfer',
                    senderId: senderId,
                    receiverId: receiver.id,
                }
            });
        });

        res.json({ message: 'Transfer successful', transfer });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal transfer failed', error });
    }
};

// Deposit Funds
export const deposit = async (req: any, res: Response) => {
    try {
        const userId = req.user.id;
        const { amount } = req.body;
        const numAmount = Number(amount);

        if (!numAmount || numAmount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }

        // Update Balance
        const updatedOrg = await prisma.organization.update({
            where: { userId: userId },
            data: { balance: { increment: numAmount } }
        });

        // Record Transaction
        await prisma.payout.create({
            data: {
                amount: numAmount,
                currency: 'USD',
                type: 'INTERNAL',
                status: 'COMPLETED',
                description: 'Wallet Deposit',
                receiverId: userId, // Money IN
            }
        });

        res.json({ message: 'Deposit successful', balance: updatedOrg.balance });
    } catch (error) {
        console.error('Deposit error', error);
        res.status(500).json({ message: 'Deposit failed', error });
    }
};
