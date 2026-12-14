const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const verifyToken = require("../middleware/auth");
const router = express.Router();

// POST /user : đăng ký tài khoản mới (KHÔNG cần đăng nhập, nên không có verifyToken)
router.post("/", async (request, response) => {
  const { login_name, password, first_name, last_name, location, description, occupation } =
    request.body;

  // Báo lỗi cụ thể từng trường (đề yêu cầu)
  if (!login_name) return response.status(400).send("Login name is required");
  if (!password) return response.status(400).send("Password is required");
  if (!first_name) return response.status(400).send("First name is required");
  if (!last_name) return response.status(400).send("Last name is required");

  try {
    const existing = await User.findOne({ login_name: login_name });
    if (existing) {
      return response.status(400).send(`Login name "${login_name}" already exists`);
    }

    // Băm mật khẩu trước khi lưu: lỡ lộ database thì cũng không đọc được mật khẩu thật
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      login_name,
      password: hashedPassword,
      first_name,
      last_name,
      location,
      description,
      occupation,
    });

    response.status(200).json({
      _id: user._id,
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
    });
  } catch (error) {
    response.status(500).send(error.message);
  }
});

// GET /user/list : verifyToken đứng trước -> chưa đăng nhập sẽ bị 401
router.get("/list", verifyToken, async (request, response) => {
  try {
    const users = await User.find({}).select("_id first_name last_name");
    const photos = await Photo.find({});

    // Đếm số ảnh và số comment của từng user (2 con số trong sidebar)
    const result = users.map((user) => {
      let photo_count = 0;
      let comment_count = 0;
      for (const photo of photos) {
        if (String(photo.user_id) === String(user._id)) photo_count++;
        for (const comment of photo.comments) {
          if (String(comment.user_id) === String(user._id)) comment_count++;
        }
      }
      return {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        photo_count,
        comment_count,
      };
    });
    response.status(200).json(result);
  } catch (error) {
    response.status(500).send(error.message);
  }
});

// GET /user/:id : chi tiết một user
router.get("/:id", verifyToken, async (request, response) => {
  const { id } = request.params;
  if (!mongoose.isValidObjectId(id)) {
    return response.status(400).send(`Invalid user id: ${id}`);
  }
  try {
    const user = await User.findById(id).select(
      "_id first_name last_name location description occupation"
    );
    if (!user) {
      return response.status(400).send(`No user with id: ${id}`);
    }
    response.status(200).json(user);
  } catch (error) {
    response.status(500).send(error.message);
  }
});

module.exports = router;
