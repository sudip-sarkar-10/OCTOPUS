import mongoose from "mongoose";

const connectDB = async () => {
  try {
    // Use process.env.MONGO_URI instead of just MONGO_URI
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
};

export default connectDB;