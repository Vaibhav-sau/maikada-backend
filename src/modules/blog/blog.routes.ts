import { Router } from "express";

import authenticate from "../../middlewares/auth.middleware";

import upload from "../../middlewares/upload.middleware";

import {
  create,
  getBlogs,
  getBlog,
  update,
  remove,
  publish,
  unpublish,
  myBlogs,
  blogsByCategory,
  blogsByTag,
} from "./blog.controller";

const router = Router();

/* ---------- Public ---------- */

router.get("/", getBlogs);

router.get("/category/:slug", blogsByCategory);

router.get("/tag/:slug", blogsByTag);

/* ---------- Protected ---------- */

router.get("/user/me", authenticate, myBlogs);

router.post(
    "/",
    authenticate,
    upload.single("coverImage"),
    create
);
router.patch("/:id", authenticate, update);

router.delete("/:id", authenticate, remove);

router.patch("/:id/publish", authenticate, publish);

router.patch("/:id/unpublish", authenticate, unpublish);

/* ---------- Keep LAST ---------- */

router.get("/:slug", getBlog);

export default router;