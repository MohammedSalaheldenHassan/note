import express from "express";
import { health, ready } from "../controllers/healthController.js";

const router = express.Router();

router.get("/health", health);
router.get("/healthz", ready);

export default router;
