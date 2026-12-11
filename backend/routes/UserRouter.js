const express = require("express");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// Registration is public so a new visitor can create the first account.
router.post("/", async (request, response) => {
  const body = request.body || {};
  const fields = ["login_name", "password", "first_name", "last_name"];
  for (const field of fields) {
    if (typeof body[field] !== "string" || !body[field].trim()) {
      return response.status(400).json({ message: `${field} is required.` });
    }
  }
  const login_name = body.login_name.trim().toLowerCase();
  try {
    const existing = await User.findOne({ login_name });
    if (existing) return response.status(400).json({ message: "That login name is already taken." });
    const password = await bcrypt.hash(body.password, 10);
    const user = await User.create({
      login_name,
      password,
      first_name: body.first_name.trim(),
      last_name: body.last_name.trim(),
      location: String(body.location || "").trim(),
      description: String(body.description || "").trim(),
      occupation: String(body.occupation || "").trim(),
    });
    return response.status(201).json({
      _id: user._id,
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
    });
  } catch (error) {
    if (error.code === 11000) return response.status(400).json({ message: "That login name is already taken." });
    return response.status(500).json({ message: error.message });
  }
});

// Everything below this line requires a valid login token.
router.use(authenticateToken);

router.get("/list", async (_request, response) => {
  try {
    const users = await User.find({}).select("_id first_name last_name").lean();
    const photos = await Photo.find({}).select("user_id comments.user_id").lean();
    const result = users.map((user) => {
      let photo_count = 0;
      let comment_count = 0;
      for (const photo of photos) {
        if (String(photo.user_id) === String(user._id)) photo_count += 1;
        for (const comment of photo.comments || []) {
          if (String(comment.user_id) === String(user._id)) comment_count += 1;
        }
      }
      return { ...user, photo_count, comment_count };
    });
    return response.json(result);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (request, response) => {
  const id = request.params.id;
  if (!mongoose.isValidObjectId(id)) return response.status(400).json({ message: `Invalid user id: ${id}` });
  try {
    const user = await User.findById(id).select("_id first_name last_name location description occupation");
    if (!user) return response.status(400).json({ message: `User not found: ${id}` });
    return response.json(user);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
});

module.exports = router;
