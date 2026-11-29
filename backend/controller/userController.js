import User from "../model/user.js";
import Post from "../model/post.js";
import { uploadToCloudinary } from "../middleware/upload.js";

// Fetch user profile info (Used by Topbar & Settings)
export const getUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ message: "Error fetching user profile" });
  }
};

// Fetch user profile + visible posts (Used by UserProfile page)
export const getUserProfileWithPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const { viewerId } = req.query;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const allPosts = await Post.find({
      $or: [{ user: userId }, { userId }, { author: userId }],
    }).sort({ createdAt: -1 });

    const isOwner = Boolean(viewerId && viewerId === userId);
    const isFriend = Boolean(
      viewerId &&
        user.followers?.some((id) => id.toString() === viewerId) &&
        user.following?.some((id) => id.toString() === viewerId)
    );

    const posts =
      isOwner || isFriend
        ? allPosts
        : allPosts.filter((post) => post.visibility !== "private");

    res.json({ user, posts });
  } catch (error) {
    console.error("Get Profile With Posts Error:", error);
    res.status(500).json({ message: "Error fetching user profile and posts" });
  }
};

// Update user profile
export const updateUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const { firstname, lastname, username, bio } = req.body;

    // Verify username uniqueness if it changed
    if (username) {
      const existingUser = await User.findOne({ username, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({ message: "Username is already taken" });
      }
    }

    const updateFields = { firstname, lastname, username, bio };

    if (req.file) {
      updateFields.avatar = await uploadToCloudinary(
        req.file.buffer,
        req.file.mimetype
      );
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateFields, {
      new: true,
    }).select("-password");

    res.json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({
      message: "Error updating user profile",
      error: error?.message || error?.error?.message || JSON.stringify(error),
    });
  }
};

// FOLLOW / UNFOLLOW USER
export const toggleFollowUser = async (req, res) => {
  try {
    const { userId } = req.params; // Target user to follow/unfollow
    const { currentUserId } = req.body; // Logged-in user

    if (!currentUserId) {
      return res.status(400).json({ message: "Current user ID is required" });
    }

    if (userId === currentUserId) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const [targetUser, currentUser] = await Promise.all([
      User.findById(userId),
      User.findById(currentUserId),
    ]);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isFollowing = targetUser.followers.some(
      (id) => id.toString() === currentUserId
    );

    if (isFollowing) {
      // Unfollow
      await Promise.all([
        User.findByIdAndUpdate(userId, { $pull: { followers: currentUserId } }),
        User.findByIdAndUpdate(currentUserId, { $pull: { following: userId } }),
      ]);
    } else {
      // Follow
      await Promise.all([
        User.findByIdAndUpdate(userId, { $addToSet: { followers: currentUserId } }),
        User.findByIdAndUpdate(currentUserId, { $addToSet: { following: userId } }),
      ]);
    }

    const updatedTarget = await User.findById(userId).select("-password");

    res.status(200).json({
      isFollowing: !isFollowing,
      followersCount: updatedTarget.followers.length,
      followers: updatedTarget.followers,
    });
  } catch (error) {
    console.error("Toggle Follow Error:", error);
    res.status(500).json({ message: "Failed to update follow status" });
  }
};