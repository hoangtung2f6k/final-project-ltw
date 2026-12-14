const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  first_name: { type: String },
  last_name: { type: String },
  location: { type: String },
  description: { type: String },
  occupation: { type: String },
  login_name: { type: String }, // Final Problem 1: tên dùng để đăng nhập
  password: { type: String }, // Final Problem 4: lưu bản đã băm bằng bcrypt, không lưu mật khẩu thật
});

module.exports = mongoose.model.Users || mongoose.model("Users", userSchema);
