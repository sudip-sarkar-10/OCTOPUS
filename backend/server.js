import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import userRoutes from "./route/userRoute.js";
import { fileURLToPath } from "url";

// Load env before connecting DB
dotenv.config();

import connectDB from "./config/connect.js";
import authRoutes from "./route/authRoute.js";
import searchRoutes from "./route/searchRoute.js";
import postRoutes from "./route/postRoute.js";
import messageRoute from "./route/messageRoute.js";
import notificationRoute from "./route/notificationRoute.js";
// ...

// ... your existing imports and app.use() lines ...

// Construct __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploaded files statically using an absolute path
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoute);
app.use("/api/notifications", notificationRoute);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});