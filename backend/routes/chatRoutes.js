import express from "express";
import protect from "../middleware/auth.js";
import { askQuestion } from "../controllers/chatController.js";

const router = express.Router();

router.post("/", protect, askQuestion);

export default router;