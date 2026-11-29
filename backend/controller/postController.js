import Post from "../model/post.js";
import User from "../model/user.js";
import { uploadToCloudinary } from "../middleware/upload.js";

// 1. Create a new post
export const createPost = async (req, res) => {
  try {
    const { caption, userId, visibility } = req.body;
    let mediaUrl = null;
    let mediaType = null;

    if (req.file) {
      mediaUrl = await uploadToCloudinary(req.file.buffer, req.file.mimetype);
      mediaType = req.file.mimetype.startsWith("video/") ? "video" : "image";
    }

    const postVisibility = visibility === "private" ? "private" : "public";

    const newPost = new Post({
      caption,
      mediaUrl,
      mediaType,
      user: userId,
      visibility: postVisibility,
    });

    await newPost.save();
    await newPost.populate("user", "username firstname lastname avatar");

    res.status(201).json({
      message: "Post created successfully",
      post: newPost,
    });
  } catch (error) {
    console.error("Create Post Error:", error);
    res.status(500).json({
      message: "Failed to create post",
      error: error?.message || error?.error?.message || JSON.stringify(error),
    });
  }
};

// 2. Get Home Feed
export const getHomeFeed = async (req, res) => {
  try {
    const { userId } = req.params;

    const currentUser = await User.findById(userId);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const followingSet = new Set(
      (currentUser.following || []).map((id) => id.toString())
    );
    const followerSet = new Set(
      (currentUser.followers || []).map((id) => id.toString())
    );

    // Friends = mutual follow (both users follow each other) + self
    const friendIds = [
      currentUser._id,
      ...(currentUser.following || []).filter((id) =>
        followerSet.has(id.toString())
      ),
    ];

    const networkUserIds = [
      ...(currentUser.following || []),
      ...(currentUser.followers || []),
      currentUser._id,
    ];

    // Network posts: show public posts from network OR private posts from friends/self
    const networkPosts = await Post.find({
      $or: [
        { user: { $in: networkUserIds }, visibility: { $ne: "private" } },
        { user: { $in: friendIds }, visibility: "private" },
      ],
    })
      .populate("user", "username firstname lastname avatar")
      .sort({ createdAt: -1 })
      .limit(200);

    // Global top viewed posts: strictly public posts only
    const topViewedPosts = await Post.find({
      visibility: { $ne: "private" },
    })
      .populate("user", "username firstname lastname avatar")
      .sort({ views: -1, createdAt: -1 })
      .limit(100);

    const postMap = new Map();

    networkPosts.forEach((post) => {
      postMap.set(post._id.toString(), post);
    });

    topViewedPosts.forEach((post) => {
      if (!postMap.has(post._id.toString())) {
        postMap.set(post._id.toString(), post);
      }
    });

    const feedPosts = Array.from(postMap.values());

    res.status(200).json(feedPosts);
  } catch (error) {
    console.error("Home Feed Error:", error);
    res.status(500).json({ message: "Failed to fetch feed", error: error.message });
  }
};

// 3. Increment Views
export const incrementViews = async (req, res) => {
  try {
    const { postId } = req.params;
    await Post.findByIdAndUpdate(postId, { $inc: { views: 1 } });
    res.status(200).json({ message: "View count updated" });
  } catch (error) {
    console.error("View Count Error:", error);
    res.status(500).json({ message: "Error updating views" });
  }
};

// 4. Delete Post
export const deletePost = async (req, res) => {
  try {
    const { postId } = req.params;
    await Post.findByIdAndDelete(postId);
    res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Delete Post Error:", error);
    res.status(500).json({ message: "Error deleting post" });
  }
};

// GET EXPLORE POSTS (Public only: Most Viewed first, then Latest)
export const getExplorePosts = async (req, res) => {
  try {
    const { sort = "popular" } = req.query;

    const sortOrder =
      sort === "latest"
        ? { createdAt: -1 }
        : { views: -1, createdAt: -1 };

    const posts = await Post.find({ visibility: { $ne: "private" } })
      .populate("user", "username firstname lastname avatar")
      .sort(sortOrder)
      .limit(200);

    res.status(200).json(posts);
  } catch (error) {
    console.error("Get Explore Posts Error:", error);
    res.status(500).json({ message: "Failed to fetch explore posts" });
  }
};

// INCREMENT POST VIEW COUNT
export const incrementPostView = async (req, res) => {
  try {
    const { postId } = req.params;
    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!updatedPost) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.status(200).json({ views: updatedPost.views });
  } catch (error) {
    console.error("Increment View Error:", error);
    res.status(500).json({ message: "Failed to update view count" });
  }
};