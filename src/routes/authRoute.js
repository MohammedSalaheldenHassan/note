import express from 'express';
import { createAccount, login, logout } from '../controllers/authController.js';
import validate from '../middleware/validationMiddleware.js';
import { loginSchema, registerSchema } from '../validators/authValidator.js';
import loginLimit from '../middleware/retlimtMiddleware.js';

const route = express.Router();

route.use(express.json());

route.post('/auth/login', loginLimit, validate(loginSchema), login);
route.post('/auth/register', validate(registerSchema), createAccount);
route.post('/auth/logout', logout);

export default route;