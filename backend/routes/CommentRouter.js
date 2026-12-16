const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const verifyToken = require("../middleware/auth");
const router = express.Router();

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
