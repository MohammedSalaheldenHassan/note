import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadImage = async (buffer, mimetype, folder = "profiles") => {
  const dataUri = `data:${mimetype};base64,${buffer.toString("base64")}`;
  return cloudinary.uploader.upload(dataUri, { folder });
};

export default cloudinary;
