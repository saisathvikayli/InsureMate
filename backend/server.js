import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import policyRoutes from "./routes/policyRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import compareRoutes from "./routes/compareRoutes.js";

dotenv.config();
connectDB();

const app = express();

// allow the react app to call this api
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("insuremate api running");
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/policies", policyRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/compare", compareRoutes);

// handles multer errors like wrong file type or too big
app.use((err, req, res, next) => {
  res.status(400).json({ message: err.message || "something went wrong" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`server running on port ${PORT}`));