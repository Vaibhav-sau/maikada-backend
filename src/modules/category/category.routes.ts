import { Router } from "express";

import authenticate from "../../middlewares/auth.middleware";
import authorize from "../../middlewares/authorize.middleware";

import { UserRole } from "@prisma/client";

import {
  getAllCategories,
  create,
} from "./category.controller";

const router = Router();

router.get("/", getAllCategories);

router.post(
  "/",
  authenticate,
  authorize(UserRole.ADMIN),
  create
);

export default router;