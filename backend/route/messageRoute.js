import express from "express";
import {
  getFollowersForChat,
  getMessages,
  sendMessage,
} from "../controller/messageController.js";

const router = express.Router();

router.get("/followers/:userId", getFollowersForChat);
router.get("/:userId/:otherUserId", getMessages);
router.post("/send", sendMessage);

export default router;