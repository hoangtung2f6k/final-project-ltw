const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const { authenticateToken, readToken } = require("../middleware/auth");

const router = express.Router();

function publicUser(user) {
  return {
    _id: user._id,
    first_name: user.first_name,
    last_name: user.last_name,
    login_name: user.login_name,
  };
}

router.post("/login", async (request, response) => {
  const body = request.body || {};
  const login_name = String(body.login_name || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!login_name || !password) {
    return response.status(400).json({ message: "Enter both login name and password." });
  }
  try {
    const user = await User.findOne({ login_name }).select("+password");
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return response.status(400).json({ message: "Login name or password is incorrect." });
    }
    const token = jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "7d" });
    return response.json({ token, user: publicUser(user) });
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
});

router.post("/logout", (request, response) => {
  const token = readToken(request);
  if (!token) return response.status(400).json({ message: "No user is currently logged in." });
  try {
    jwt.verify(token, process.env.JWT_SECRET);
    return response.json({ message: "Logged out. Remove the token on the client." });
  } catch (_error) {
    return response.status(400).json({ message: "No valid login session exists." });
  }
});

router.get("/me", authenticateToken, (request, response) => {
  response.json({ user: publicUser(request.currentUser) });
});

module.exports = router;
