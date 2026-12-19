import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/User.js";

const makeToken = (id, expiresIn = "7d") =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn });

// only send safe fields to the frontend
const userData = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  isGuest: user.isGuest,
  createdAt: user.createdAt,
});

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "name, email and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "password must be at least 6 characters" });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: "an account with this email already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });

    res.status(201).json({ token: makeToken(user._id), user: userData(user) });
  } catch (error) {
    res.status(500).json({ message: "failed to create account" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user || !user.password) {
      return res.status(401).json({ message: "invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: "invalid email or password" });
    }

    res.json({ token: makeToken(user._id), user: userData(user) });
  } catch (error) {
    res.status(500).json({ message: "failed to log in" });
  }
};

// creates a temporary guest account so the demo works without signing up
export const guestLogin = async (req, res) => {
  try {
    const id = crypto.randomBytes(4).toString("hex");
    const user = await User.create({
      name: "Guest",
      email: `guest-${id}-${Date.now()}@insuremate.guest`,
      isGuest: true,
    });

    res.status(201).json({ token: makeToken(user._id, "1d"), user: userData(user) });
  } catch (error) {
    res.status(500).json({ message: "failed to start guest session" });
  }
};