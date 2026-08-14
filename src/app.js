import express from 'express';
import cors from 'cors';
import profileRoute from './routes/profileRoute.js';
import noteRoute from './routes/noteRoute.js';
import authRoute from './routes/authRoute.js';
import healthRoute from './routes/healthRoute.js';

const app = express();

const corsOptions = {
	origin: process.env.CORS_ORIGIN || '*',
	credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());

app.use('/api/v1', authRoute, profileRoute, noteRoute);

// health endpoints (liveness + readiness)
app.use('/', healthRoute);

export default app;