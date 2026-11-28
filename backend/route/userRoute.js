import express from "express";
import { upload } from "../middleware/upload.js";
import {
  getUserProfile,
  getUserProfileWithPosts,
  updateUserProfile,
  toggleFollowUser,
} from "../controller/userController.js";

const router = express.Router();

router.get("/profile/:userId", getUserProfileWithPosts);
router.put("/profile/:userId", upload.single("avatar"), updateUserProfile);
router.put("/follow/:userId", toggleFollowUser);
router.get("/:userId", getUserProfile);
router.put("/:userId", upload.single("avatar"), updateUserProfile);

export default router;