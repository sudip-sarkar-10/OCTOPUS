import express from "express";
import {
  getNotifications,
  sendFollowRequest,
  respondToFollowRequest,
  createSystemNotification,
} from "../controller/notificationController.js";

const router = express.Router();

router.get("/:userId", getNotifications);
router.post("/follow-request", sendFollowRequest);
router.put("/respond/:notificationId", respondToFollowRequest);
router.post("/system", createSystemNotification);

export default router;