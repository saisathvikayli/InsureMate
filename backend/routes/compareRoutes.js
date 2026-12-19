import express from "express";
import protect from "../middleware/auth.js";
import { comparePolicies } from "../controllers/compareController.js";

const router = express.Router();

router.post("/", protect, comparePolicies);

export default router;