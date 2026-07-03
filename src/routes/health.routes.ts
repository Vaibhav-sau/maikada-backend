import { Router } from "express";
import prisma from "../config/prisma";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      database: "Connected",
      message: "Backend is running successfully."
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      database: "Disconnected",
      message: "Database connection failed."
    });
  }
});

export default router;