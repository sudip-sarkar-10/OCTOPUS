import express from "express";
import { upload } from "../middleware/upload.js";
import {
  createPost,
  getHomeFeed,
  getExplorePosts,
  incrementViews,
  deletePost,
} from "../controller/postController.js";

const router = express.Router();

// Create new post with file upload
router.post("/create", upload.single("media"), createPost);

// Get combined home feed (network + top viewed)
router.get("/feed/:userId", getHomeFeed);

// Get public explore posts (Most Viewed first, then Latest)
router.get("/explore", getExplorePosts);

// Increment view count
router.put("/view/:postId", incrementViews);

// Delete post
router.delete("/:postId", deletePost);

export default router;