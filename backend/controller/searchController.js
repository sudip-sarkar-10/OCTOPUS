import User from "../model/user.js";

export const searchUsers = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || !query.trim()) {
      return res.json([]);
    }

    const safeQuery = query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const users = await User.find({ // Fixed: User instead of user
      $or: [
        { username: { $regex: safeQuery, $options: "i" } },  // Fixed: safeQuery
        { firstname: { $regex: safeQuery, $options: "i" } }, // Fixed: safeQuery
        { lastname: { $regex: safeQuery, $options: "i" } },  // Fixed: safeQuery
      ],
    }).select("-password");

    res.json(users);
  } catch (error) {
    console.error("Search Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};