import jwt from "jsonwebtoken";
import User from "../models/User.js";

// checks the token on every protected route and sets req.user
const protect = async (req, res, next) => {
  const header = req.headers.authorization || "";

  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "please log in to continue" });
  }

  try {
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "account not found, please log in again" });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "session expired, please log in again" });
  }
};

export default protect;