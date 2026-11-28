import express from "express";
import { searchUsers } from "../controller/searchController.js";

const router = express.Router();

router.get("/users", searchUsers); // Fixed

export default router;