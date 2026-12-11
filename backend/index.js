const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AdminRouter = require("./routes/AdminRouter");
const CommentRouter = require("./routes/CommentRouter");
const { authenticateToken } = require("./middleware/auth");

const app = express();
app.set("trust proxy", 1);
app.use(cors({ origin: true }));
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "images")));

// Login and logout are public endpoints. User registration is public too.
app.use("/admin", AdminRouter);
app.use("/user", UserRouter);

// All photo and comment data endpoints require a valid Bearer token.
app.use("/photosOfUser", authenticateToken, PhotoRouter);
app.use("/commentsOfUser", authenticateToken, PhotoRouter);
app.use("/commentsOfPhoto", authenticateToken, CommentRouter);
app.use("/photos", authenticateToken, PhotoRouter);

app.get("/", (_request, response) => {
  response.json({ message: "Photo Sharing API is running." });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(error.status || 500).json({ message: error.message || "Server error." });
});

const PORT = process.env.PORT || 8081;
if (!process.env.JWT_SECRET) {
  console.error("Missing JWT_SECRET. Set it in backend/.env or Codespaces Secrets.");
  process.exit(1);
}
dbConnect()
  .then(() => app.listen(PORT, "0.0.0.0", () => console.log(`API listening on ${PORT}`)))
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  });

module.exports = app;
