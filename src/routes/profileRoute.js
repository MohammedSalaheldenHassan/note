import express from "express";
import {
  createProfile,
  getProfile,
  updateProfile,
} from "../controllers/profileController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validate from "../middleware/validationMiddleware.js";
import { createProfileSchema, updateProfileSchema } from "../validators/profileValidator.js";
import { uploadToCloudinary } from "../middleware/uploadMiddleware.js";

const route = express.Router();

route.use(express.json());

route.post(
  "/profile",
  authMiddleware,
  uploadToCloudinary("profileImage"),
  validate(createProfileSchema),
  createProfile
);
route.get("/profile", authMiddleware, getProfile);
route.patch(
  "/profile",
  authMiddleware,
  uploadToCloudinary("profileImage"),
  validate(updateProfileSchema),
  updateProfile
);

export default route;
