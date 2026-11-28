import express from "express";
import multer from "multer";
import path from "path";
import {
  getUserProfile,
  getUserProfileWithPosts,
  updateUserProfile,
  toggleFollowUser,
} from "../controller/userController.js";

const router = express.Router();

// Multer config for avatar uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

router.get("/profile/:userId", getUserProfileWithPosts);
router.put("/profile/:userId", upload.single("avatar"), updateUserProfile);
router.put("/follow/:userId", toggleFollowUser);
router.get("/:userId", getUserProfile);
router.put("/:userId", upload.single("avatar"), updateUserProfile);

export default router;