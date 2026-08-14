import express from 'express';
import { createNote, deleteNote, getNote, updateNote } from '../controllers/noteController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const route = express.Router();

route.use(express.json());

route.get('/note', authMiddleware, getNote);
route.post('/note', authMiddleware, createNote);
route.patch('/note/:id', authMiddleware, updateNote);
route.delete('/note/:id', authMiddleware, deleteNote);

export default route;