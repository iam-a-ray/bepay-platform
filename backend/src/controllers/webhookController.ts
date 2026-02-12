import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const handleMestaWebhook = async (req: Request, res: Response) => {
    try {
        const event = req.body;
        console.log('Received Webhook:', JSON.stringify(event, null, 2));

        // TODO: Verify signature using Mesta SDK or manual check
        // const signature = req.headers['x-mesta-signature'];

        // Example event structure (hypothetical based on standard patterns)
        // { type: 'payout.updated', data: { id: '...', status: 'COMPLETED' } }

        if (event.type === 'payout.updated' || event.type === 'order.updated') {
            const { id, status } = event.data;

            // Find payout by Mesta ID
            // Since we didn't add a unique constraint on mestaPayoutId in schema (it's nullable string), 
            // we should findFirst.
            const payout = await prisma.payout.findFirst({
                where: { mestaPayoutId: id }
            });

            if (payout) {
                await prisma.payout.update({
                    where: { id: payout.id },
                    data: { status }
                });
                console.log(`Updated payout ${payout.id} to ${status}`);
            }
        }

        res.status(200).send('OK');
    } catch (error) {
        console.error('Webhook Error:', error);
        res.status(500).send('Server Error');
    }
};
