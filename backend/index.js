const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config(); // đọc file .env vào process.env (DB_URL, JWT_SECRET)

const dbConnect = require("./db/dbConnect");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const CommentRouter = require("./routes/CommentRouter");

dbConnect();

app.use(cors());
app.use(express.json()); // đọc body JSON -> request.body
app.use("/images", express.static("images")); // cho trình duyệt lấy file ảnh

// Đường dẫn đầy đủ = tiền tố ở đây + đường dẫn trong router.
app.use("/admin", AdminRouter); // POST /admin/login, POST /admin/logout
app.use("/user", UserRouter); // POST /user, GET /user/list, GET /user/:id
// Hai router này có nhiều tiền tố khác nhau nên gắn ở "/" và ghi đường dẫn đầy đủ bên trong
app.use("/", PhotoRouter); // GET /photosOfUser/:id, POST /photos/new
app.use("/", CommentRouter); // GET /commentsOfUser/:id, POST /commentsOfPhoto/:photo_id

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`server listening on port ${PORT}`);
});
