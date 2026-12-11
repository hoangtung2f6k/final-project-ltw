const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");

const router = express.Router();

router.post("/:photo_id", async (request, response) => {
  const { photo_id } = request.params;
  const body = request.body || {};
  const commentText = typeof body.comment === "string" ? body.comment.trim() : "";
  if (!commentText) return response.status(400).json({ message: "Comment cannot be empty." });
  if (!mongoose.isValidObjectId(photo_id)) return response.status(400).json({ message: `Invalid photo id: ${photo_id}` });

  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) return response.status(400).json({ message: "Photo not found." });
    const comment = {
      comment: commentText,
      date_time: new Date(),
      user_id: request.currentUser._id,
    };
    photo.comments.push(comment);
    await photo.save();
    const saved = photo.comments[photo.comments.length - 1];
    return response.status(201).json({
      _id: saved._id,
      comment: saved.comment,
      date_time: saved.date_time,
      user: {
        _id: request.currentUser._id,
        first_name: request.currentUser.first_name,
        last_name: request.currentUser.last_name,
      },
    });
  } catch (error) {
    return response.status(500).json({ message: error.message });
  }
});

module.exports = router;
