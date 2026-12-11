const mongoose = require("mongoose");
require("dotenv").config();

async function dbConnect() {
  if (!process.env.DB_URL) {
    throw new Error("Missing DB_URL. Put the MongoDB connection string in backend/.env.");
  }
  await mongoose.connect(process.env.DB_URL);
  console.log("Connected to MongoDB Atlas.");
}

module.exports = dbConnect;
