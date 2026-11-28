import User from "../model/user.js";
import Message from "../model/message.js";

// 1. Get all users who follow the logged-in user
export const getFollowersForChat = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUser = await User.findById(userId).populate(
      "followers",
      "username name avatar profilePic" // fields from your User model
    );

    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(currentUser.followers || []);
  } catch (error) {
    res.status(500).json({ message: "Error fetching followers", error: error.message });
  }
};

// 2. Get chat messages between current user and selected follower
export const getMessages = async (req, res) => {
  try {
    const { userId, otherUserId } = req.params;

    const messages = await Message.find({
      $or: [
        { senderId: userId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: userId },
      ],
    }).sort({ createdAt: 1 }); // Oldest first

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: "Error fetching messages", error: error.message });
  }
};

// 3. Send a new message
export const sendMessage = async (req, res) => {
  try {
    const { senderId, receiverId, text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Message cannot be empty" });
    }

    const newMessage = await Message.create({
      senderId,
      receiverId,
      text,
    });

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ message: "Error sending message", error: error.message });
  }
};