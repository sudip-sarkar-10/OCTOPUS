import Notification from "../model/notification.js";
import User from "../model/user.js";

// 1. Get all notifications (system + follow requests) for logged-in user
export const getNotifications = async (req, res) => {
  try {
    const { userId } = req.params;

    const notifications = await Notification.find({ recipientId: userId })
      .populate("senderId", "username firstname lastname avatar")
      .sort({ createdAt: -1 });

    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Error fetching notifications", error: error.message });
  }
};

// 2. Send a follow request (call this when a user clicks "Follow")
export const sendFollowRequest = async (req, res) => {
  try {
    const { senderId, recipientId } = req.body;

    if (senderId === recipientId) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    // Check if a pending request already exists
    const existing = await Notification.findOne({
      senderId,
      recipientId,
      type: "follow_request",
      status: "pending",
    });

    if (existing) {
      return res.status(400).json({ message: "Follow request already sent" });
    }

    const sender = await User.findById(senderId);

    const notification = await Notification.create({
      recipientId,
      senderId,
      type: "follow_request",
      message: `${sender.username} sent you a follow request.`,
      status: "pending",
    });

    res.status(201).json(notification);
  } catch (error) {
    res.status(500).json({ message: "Error sending follow request", error: error.message });
  }
};

// 3. Accept or Decline a follow request
export const respondToFollowRequest = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const { action } = req.body; // "accept" or "decline"

    const notification = await Notification.findById(notificationId);
    if (!notification || notification.type !== "follow_request") {
      return res.status(404).json({ message: "Follow request not found" });
    }

    if (action === "accept") {
      notification.status = "accepted";
      notification.isRead = true;
      await notification.save();

      // Add to followers & following arrays without duplicates
      await User.findByIdAndUpdate(notification.recipientId, {
        $addToSet: { followers: notification.senderId },
      });
      await User.findByIdAndUpdate(notification.senderId, {
        $addToSet: { following: notification.recipientId },
      });

      // Notify the requester that their request was accepted
      const recipient = await User.findById(notification.recipientId);
      await Notification.create({
        recipientId: notification.senderId,
        senderId: notification.recipientId,
        type: "follow_accepted",
        message: `${recipient.username} accepted your follow request.`,
        status: "info",
      });
    } else if (action === "decline") {
      notification.status = "declined";
      notification.isRead = true;
      await notification.save();
    } else {
      return res.status(400).json({ message: "Invalid action" });
    }

    res.status(200).json(notification);
  } catch (error) {
    res.status(500).json({ message: "Error updating follow request", error: error.message });
  }
};

// 4. Create a System Notification (for welcome alerts, security updates, etc.)
export const createSystemNotification = async (req, res) => {
  try {
    const { recipientId, message } = req.body;

    const notification = await Notification.create({
      recipientId,
      senderId: null,
      type: "system",
      message,
      status: "info",
    });

    res.status(201).json(notification);
  } catch (error) {
    res.status(500).json({ message: "Error creating system notification", error: error.message });
  }
};