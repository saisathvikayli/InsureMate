import express from "express";
import { comparePolicies } from "../controllers/compareController.js";

const router = express.Router();

router.post("/", comparePolicies);

export default router;