import { prisma } from "../config/db.js";

export const health = async (req, res) => {
  const uptime = process.uptime();
  const memoryUsage = process.memoryUsage();
  let dbStatus = "ok";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (e) {
    dbStatus = "error";
  }

  return res.status(200).json({
    status: "ok",
    uptime,
    memoryUsage,
    db: dbStatus,
  });
};

export const ready = async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ ready: true });
  } catch (e) {
    return res.status(503).json({ ready: false });
  }
};
