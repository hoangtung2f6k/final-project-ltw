const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const router = express.Router();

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

    const passwordOk = await bcrypt.compare(password || "", user.password || "");
    if (!passwordOk) {
      return response.status(400).send("Wrong password");
    }

    const token = jwt.sign({ userId: String(user._id) }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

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

router.post("/logout", (request, response) => {
  if (!request.headers["authorization"]) {
    return response.status(400).send("No user is logged in");
  }
  response.status(200).json({ message: "Logged out" });
});

module.exports = router;
