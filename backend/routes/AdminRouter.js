const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const router = express.Router();

// POST /admin/login   body: { login_name, password }
router.post("/login", async (request, response) => {
  const { login_name, password } = request.body;
  if (!login_name) {
    return response.status(400).send("Login name is required");
  }
  try {
    const user = await User.findOne({ login_name: login_name });
    if (!user) {
      return response.status(400).send(`Login name "${login_name}" does not exist`);
    }

    // Mật khẩu trong database đã được băm (hash). bcrypt.compare so mật khẩu gõ vào với bản băm.
    const passwordOk = await bcrypt.compare(password || "", user.password || "");
    if (!passwordOk) {
      return response.status(400).send("Wrong password");
    }

    // Tạo token (JWT) chứa id của user. Client sẽ gửi lại token này ở mọi request sau.
    const token = jwt.sign({ userId: String(user._id) }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // Chỉ trả những gì app cần (KHÔNG trả password)
    response.status(200).json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
      token: token,
    });
  } catch (error) {
    response.status(500).send(error.message);
  }
});

// POST /admin/logout
// Với JWT, server không lưu gì cả: logout = client tự xoá token của mình.
// Server chỉ kiểm tra: không có token nghĩa là chưa đăng nhập -> 400 (theo đề).
router.post("/logout", (request, response) => {
  if (!request.headers["authorization"]) {
    return response.status(400).send("No user is logged in");
  }
  response.status(200).json({ message: "Logged out" });
});

module.exports = router;
