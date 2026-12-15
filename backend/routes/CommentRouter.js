const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const verifyToken = require("../middleware/auth");
const router = express.Router();

router.get("/commentsOfUser/:id", verifyToken, async (request, response) => {
  const { id } = request.params;
  if (!mongoose.isValidObjectId(id)) {
    return response.status(400).send(`Invalid user id: ${id}`);
  }
  try {
    const photos = await Photo.find({ "comments.user_id": id });

    const result = [];
    for (const photo of photos) {
      for (const comment of photo.comments) {
        if (String(comment.user_id) === id) {
          result.push({
            _id: comment._id,
            comment: comment.comment,
            date_time: comment.date_time,
            photo_id: photo._id,
            photo_owner_id: photo.user_id,
            file_name: photo.file_name,
          });
        }
      }
    }
    response.status(200).json(result);
  } catch (error) {
    response.status(500).send(error.message);
  }
});

router.post("/commentsOfPhoto/:photo_id", verifyToken, async (request, response) => {
  const { photo_id } = request.params;
  const { comment } = request.body;

  if (!comment || !comment.trim()) {
    return response.status(400).send("Comment cannot be empty");
  }
  if (!mongoose.isValidObjectId(photo_id)) {
    return response.status(400).send(`Invalid photo id: ${photo_id}`);
  }
  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return response.status(400).send(`No photo with id: ${photo_id}`);
    }

    photo.comments.push({
      comment: comment,
      date_time: new Date(),
      user_id: request.userId,
    });
    await photo.save();
    response.status(200).json(photo);
  } catch (error) {
    response.status(500).send(error.message);
  }
});

module.exports = router;
