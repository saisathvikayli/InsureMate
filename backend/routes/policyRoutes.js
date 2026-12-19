import express from "express";
import protect from "../middleware/auth.js";
import upload from "../middleware/upload.js";
import {
  uploadPolicy,
  getPolicies,
  getPolicyById,
  deletePolicy,
} from "../controllers/policyController.js";

const router = express.Router();

// every policy route needs a logged in user
router.use(protect);

router.post("/upload", upload.single("policy"), uploadPolicy);
router.get("/", getPolicies);
router.get("/:id", getPolicyById);
router.delete("/:id", deletePolicy);

export default router;