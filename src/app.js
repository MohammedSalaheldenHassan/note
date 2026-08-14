import express from 'express';
import profileRoute from './routes/profileRoute.js';
import noteRoute from './routes/noteRoute.js';
import authRoute from './routes/authRoute.js';
const app = express();

app.use(express.json());

app.use('/api/v1', authRoute,profileRoute,noteRoute);


export default app;