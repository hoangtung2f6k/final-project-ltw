const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  first_name: { type: String, required: true, trim: true },
  last_name: { type: String, required: true, trim: true },
  location: { type: String },
  description: { type: String },
  occupation: { type: String },
  login_name: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
  password: { type: String, select: false },
});

module.exports = mongoose.model.Users || mongoose.model("Users", userSchema);
