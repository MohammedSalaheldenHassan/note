import multer from "multer";
import { uploadImage } from "../utils/cloudinary.js";

const storage = multer.memoryStorage();

const upload = multer({ storage });

export const uploadToCloudinary = (fieldName = "profileImage") => {
  return [
    upload.single(fieldName),
    async (req, res, next) => {
      try {
        if (!req.file) return next();
        const { buffer, mimetype } = req.file;
        const result = await uploadImage(buffer, mimetype, "profiles");
        req.body.profileImage = result.secure_url || result.url;
        return next();
      } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Image upload failed" });
      }
    },
  ];
};

export default upload;