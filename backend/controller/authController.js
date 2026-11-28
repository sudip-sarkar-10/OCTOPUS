import User from "../model/user.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Helper to generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || "secretkey", {
    expiresIn: "7d",
  });
};

// SIGNUP
export const signup = async (req, res) => {
  try {
    const { username, firstname, lastname, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return res.status(400).json({ message: "Email or username already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      username,
      firstname,
      lastname,
      email,
      password: hashedPassword,
    });

    const token = generateToken(newUser._id);

    res.status(201).json({
      token,
      userId: newUser._id,
      user: {
        _id: newUser._id,
        username: newUser.username,
        firstname: newUser.firstname,
        lastname: newUser.lastname,
        email: newUser.email,
        avatar: newUser.avatar,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Server error during signup", error: error.message });
  }
};

// LOGIN (Accepts Email OR Username)
export const login = async (req, res) => {
  try {
    const { identifier, email, username, password } = req.body;
    const loginInput = (identifier || email || username || "").trim();

    if (!loginInput || !password) {
      return res.status(400).json({ message: "Please enter email/username and password" });
    }

    // Find user by either email or username
    const user = await User.findOne({
      $or: [{ email: loginInput }, { username: loginInput }],
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check password (supports both bcrypt-hashed passwords and plain-text seeded passwords)
    let isMatch = false;
    if (user.password.startsWith("$2a$") || user.password.startsWith("$2b$")) {
      isMatch = await bcrypt.compare(password, user.password);
    } else {
      isMatch = user.password === password;
    }

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      token,
      userId: user._id,
      user: {
        _id: user._id,
        username: user.username,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login", error: error.message });
  }
};