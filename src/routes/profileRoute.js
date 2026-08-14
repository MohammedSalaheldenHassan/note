import express from "express";
import {
  createProfile,
  getProfile,
  updateProfile,
} from "../controllers/profileController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validate from "../middleware/validationMiddleware.js";
import { createProfileSchema, updateProfileSchema } from "../validators/profileValidator.js";

const route = express.Router();

route.use(express.json());

route.post("/profile", authMiddleware, validate(createProfileSchema), createProfile);
route.get("/profile", authMiddleware, getProfile);
route.patch("/profile", authMiddleware, validate(updateProfileSchema), updateProfile);

export default route;
