import React, { useEffect, useState } from "react";
import { Alert, Button, Card, CardContent, CardMedia, TextField, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel, { postModel } from "../../lib/fetchModelData";

function formatDate(value) {
  return new Date(value).toLocaleString();
}

function PhotoCard({ photo, onCommentAdded }) {
  const [newComment, setNewComment] = useState("");
  const [error, setError] = useState("");

  const handleAddComment = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await postModel(`/commentsOfPhoto/${photo._id}`, { comment: newComment });
      setNewComment("");
      onCommentAdded();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Card variant="outlined" sx={{ mb: 3 }}>
      <CardMedia
        component="img"
        image={`/images/${photo.file_name}`}
        alt={photo.file_name}
        sx={{ maxHeight: 400, objectFit: "contain" }}
      />
      <CardContent>
        <Typography variant="caption" color="text.secondary">
          Posted: {formatDate(photo.date_time)}
        </Typography>
        <Typography variant="subtitle1" sx={{ mt: 1 }}>
          Comments
        </Typography>
        {photo.comments.length === 0 && <Typography variant="body2">No comments yet.</Typography>}
        {photo.comments.map((comment) => (
          <div key={comment._id} style={{ marginTop: 8 }}>
            <Typography variant="body2">
              <Link to={`/users/${comment.user._id}`}>
                {comment.user.first_name} {comment.user.last_name}
              </Link>{" "}
              · {formatDate(comment.date_time)}
            </Typography>
            <Typography variant="body1">{comment.comment}</Typography>
          </div>
        ))}

        <form onSubmit={handleAddComment} style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <TextField
            label="Add a comment"
            size="small"
            fullWidth
            value={newComment}
            onChange={(event) => setNewComment(event.target.value)}
          />
          <Button type="submit" variant="contained">
            Send
          </Button>
        </form>
        {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
      </CardContent>
    </Card>
  );
}

function UserPhotos() {
  const { userId } = useParams();
  const [photos, setPhotos] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    fetchModel(`/photosOfUser/${userId}`)
      .then(setPhotos)
      .catch(() => setPhotos([]));
  }, [userId, reload]);

  if (photos === null) {
    return <Typography>Loading...</Typography>;
  }
  if (photos.length === 0) {
    return <Typography>No photos found.</Typography>;
  }

  const reloadPhotos = () => setReload(reload + 1);

  return (
    <div>
      {photos.map((photo) => (
        <PhotoCard key={photo._id} photo={photo} onCommentAdded={reloadPhotos} />
      ))}
    </div>
  );
}

export default UserPhotos;
