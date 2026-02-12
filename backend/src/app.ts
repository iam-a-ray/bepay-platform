import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import organizationRoutes from './routes/organizationRoutes';

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

import payoutsRoutes from './routes/payoutsRoutes';
import internalRoutes from './routes/internalRoutes';

import webhookRoutes from './routes/webhookRoutes';

app.use('/api/auth', authRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/payouts', payoutsRoutes);
app.use('/api/internal', internalRoutes);
app.use('/api/webhooks', webhookRoutes);



app.get('/', (req, res) => {
    res.json({ message: 'Welcome to bepay money API' });
});

export default app;
