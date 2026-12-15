const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();

const dbConnect = require("./db/dbConnect");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const CommentRouter = require("./routes/CommentRouter");

dbConnect();

app.use(cors());
app.use(express.json());
app.use("/images", express.static("images"));

app.use("/admin", AdminRouter);
app.use("/user", UserRouter);
app.use("/", PhotoRouter);
app.use("/", CommentRouter);

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`server listening on port ${PORT}`);
});
