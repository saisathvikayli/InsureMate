import express from "express";
import protect from "../middleware/auth.js";
import { getMe, updateMe, deleteMe } from "../controllers/userController.js";

const router = express.Router();

router.use(protect);

router.get("/me", getMe);
router.put("/me", updateMe);
router.delete("/me", deleteMe);

export default router;