import { prisma } from "../config/db.js";

//create profile
export const createProfile = async (req, res) => {
  const { userName, profileImage, Bio } = req.body;
  const userId = req.user?.id;
  try {
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!userName || !Bio) {
      return res
        .status(400)
        .json({ success: false, message: "userName and Bio are required" });
    }

    const existProfile = await prisma.profile.findFirst({ where: { userId } });

    if (existProfile) {
      return res.status(409).json({ message: "profile already exists" });
    }

    const profile = await prisma.profile.create({
      data: { userId, userName, profileImage: profileImage || "", Bio },
    });

    return res
      .status(201)
      .json({
        success: true,
        message: "profile created successfully",
        profile,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "internal server error" });
  }
};

// get current profile
export const getProfile = async (req, res) => {
  const userId = req.user?.id;
  try {
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const profile = await prisma.profile.findFirst({ where: { userId } });

    if (!profile) {
      return res.status(404).json({ message: "profile not found" });
    }

    return res.status(200).json({ success: true, profile });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "internal server error" });
  }
};

//update current profile
export const updateProfile = async (req, res) => {
  const { userName, profileImage, Bio } = req.body;
  const userId = req.user?.id;
  try {
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const profile = await prisma.profile.findFirst({ where: { userId } });

    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: "profile not found" });
    }

    const update = await prisma.profile.update({
      where: { id: profile.id },
      data: {
        ...(userName !== undefined && { userName }),
        ...(profileImage !== undefined && { profileImage }),
        ...(Bio !== undefined && { Bio }),
      },
    });

    return res
      .status(200)
      .json({
        success: true,
        message: "Profile updated successfully",
        profile: update,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "internal server error" });
  }
};

//delete current profile
export const deleteProfile = async (req, res) => {
  const userId = req.user?.id;
  try {
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const profile = await prisma.profile.findFirst({ where: { userId } });
    if (!profile) return res.status(404).json({ message: "profile not found" });

    await prisma.profile.delete({ where: { id: profile.id } });
    return res
      .status(200)
      .json({ success: true, message: "Profile deleted successfully" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "internal server error" });
  }
};
