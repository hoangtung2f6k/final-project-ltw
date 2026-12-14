const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const verifyToken = require("../middleware/auth");
const router = express.Router();

// multer = thư viện đọc file được gửi lên (form kiểu multipart/form-data).
// diskStorage: lưu file vào thư mục "images" với tên mới không trùng: <thời gian>.<đuôi file>
const storage = multer.diskStorage({
  destination: "images",
  filename: (request, file, callback) => {
    callback(null, Date.now() + path.extname(file.originalname)); // vd: 1765790000000.jpg
  },
});
const upload = multer({ storage: storage });

// GET /photosOfUser/:id : ảnh của user, mỗi comment kèm thông tin người viết
router.get("/photosOfUser/:id", verifyToken, async (request, response) => {
  const { id } = request.params;
  if (!mongoose.isValidObjectId(id)) {
    return response.status(400).send(`Invalid user id: ${id}`);
  }
  try {
    const photos = await Photo.find({ user_id: id });

    // Tạo object MỚI cho từng ảnh (document Mongoose không cho thêm field lạ như "user")
    const result = [];
    for (const photo of photos) {
      const comments = [];
      for (const comment of photo.comments) {
        const user = await User.findById(comment.user_id).select("_id first_name last_name");
        comments.push({
          _id: comment._id,
          comment: comment.comment,
          date_time: comment.date_time,
          user: user,
        });
      }
      result.push({
        _id: photo._id,
        user_id: photo.user_id,
        file_name: photo.file_name,
        date_time: photo.date_time,
        comments: comments,
      });
    }
    response.status(200).json(result);
  } catch (error) {
    response.status(500).send(error.message);
  }
});

// POST /photos/new : upload ảnh. Thứ tự: kiểm tra đăng nhập -> multer lưu file -> hàm của mình
// upload.single("uploadedphoto"): lấy 1 file ở trường tên "uploadedphoto", đặt vào request.file
router.post("/photos/new", verifyToken, upload.single("uploadedphoto"), async (request, response) => {
  if (!request.file) {
    return response.status(400).send("No file uploaded");
  }
  try {
    const photo = await Photo.create({
      file_name: request.file.filename, // tên mới mà diskStorage đã đặt
      date_time: new Date(),
      user_id: request.userId, // do verifyToken gắn vào
      comments: [],
    });
    response.status(200).json(photo);
  } catch (error) {
    response.status(500).send(error.message);
  }
});

module.exports = router;
