import express from "express";
import upload from "../middleware/upload.js";
import { uploadPolicy, getPolicies, getPolicyById } from "../controllers/policyController.js";

const router = express.Router();

router.post("/upload", upload.single("policy"), uploadPolicy);
router.get("/", getPolicies);
router.get("/:id", getPolicyById);

export default router;