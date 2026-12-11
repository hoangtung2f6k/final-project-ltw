const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs/promises");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();
const imageDirectory = path.join(__dirname, "..", "images");
const upload = multer({
  dest: imageDirectory,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});

// POST /photos/new. Accept the assignment's uploadedphoto field and any one-file client.
router.post("/new", upload.any(), async (request, response) => {
  const file = request.files && request.files[0];
  if (!file) return response.status(400).json({ message: "Choose an image file to upload." });
  if (!file.mimetype.startsWith("image/")) {
    await fs.unlink(file.path).catch(() => {});
    return response.status(400).json({ message: "The uploaded file must be an image." });
  }

  const extension = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, "");
  const file_name = `${crypto.randomUUID()}${extension || ".img"}`;
  const destination = path.join(imageDirectory, file_name);
  try {
    await fs.rename(file.path, destination);
    const photo = await Photo.create({ file_name, date_time: new Date(), user_id: request.currentUser._id, comments: [] });
    return response.status(201).json(photo);
  } catch (error) {
    await fs.unlink(destination).catch(() => {});
    return response.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (request, response) => {
  const id = request.params.id;
  if (!mongoose.isValidObjectId(id)) return response.status(400).json({ message: `Invalid id: ${id}` });
  try {
    if (request.baseUrl === "/commentsOfUser") return await sendCommentsOfUser(id, response);

    const photos = await Photo.find({ user_id: id }).sort({ date_time: -1 }).lean();
    const result = await Promise.all(photos.map(async (photo) => {
      const comments = await Promise.all((photo.comments || []).map(async (comment) => {
        const user = await User.findById(comment.user_id).select("_id first_name last_name").lean();
        return { _id: comment._id, comment: comment.comment, date_time: comment.date_time, user };
      }));
      return {
        _id: photo._id,
        user_id: photo.user_id,
        file_name: photo.file_name,
        date_time: photo.date_time,
        comments,
      };
    }));
    return response.json(result);
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
});

async function sendCommentsOfUser(id, response) {
  const photos = await Photo.find({}).select("_id user_id file_name comments").lean();
  const result = [];
  for (const photo of photos) {
    for (const comment of photo.comments || []) {
      if (String(comment.user_id) === id) {
        result.push({
          _id: comment._id,
          comment: comment.comment,
          date_time: comment.date_time,
          photo_id: photo._id,
          file_name: photo.file_name,
          photo_owner_id: photo.user_id,
        });
      }
    }
  }
  return response.json(result);
}

module.exports = router;
