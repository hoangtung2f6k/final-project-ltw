import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardContent, CardMedia, TextField, Typography } from "@mui/material";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel, { postModel } from "../../lib/fetchModelData";

function formatDate(value) {
  return new Date(value).toLocaleString();
}

// Một thẻ ảnh: ảnh + các comment + ô thêm comment (Final Problem 2)
// onCommentAdded: hàm của cha (UserPhotos), gọi để tải lại ảnh sau khi thêm comment
function PhotoCard({ photo, onCommentAdded }) {
  const [newComment, setNewComment] = useState("");
  const [error, setError] = useState("");

  const handleAddComment = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await postModel(`/commentsOfPhoto/${photo._id}`, { comment: newComment });
      setNewComment("");
      onCommentAdded(); // tải lại -> comment mới hiện ngay
    } catch (err) {
      setError(err.message); // vd: Comment cannot be empty
    }
  };

  return (
    <Card id={photo._id} variant="outlined" sx={{ mb: 3 }}>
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

        {/* Ô thêm comment cho ĐÚNG ảnh này */}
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

function UserPhotos({ advanced }) {
  const { userId, photoId } = useParams();
  const { hash } = useLocation(); // "#<photoId>" khi đi từ trang comment sang
  const navigate = useNavigate();
  const [photos, setPhotos] = useState(null); // null = đang tải
  // Mỗi lần reload tăng lên 1 -> useEffect bên dưới chạy lại -> tải lại ảnh
  const [reload, setReload] = useState(0);

  useEffect(() => {
    fetchModel(`/photosOfUser/${userId}`)
      .then(setPhotos)
      .catch(() => setPhotos([]));
  }, [userId, reload]);

  // Sau khi ảnh đã vẽ xong thì cuộn tới ảnh được chỉ định
  useEffect(() => {
    if (hash && photos && photos.length > 0) {
      const element = document.getElementById(hash.slice(1));
      if (element) element.scrollIntoView();
    }
  }, [hash, photos]);

  if (photos === null) {
    return <Typography>Loading...</Typography>;
  }
  if (photos.length === 0) {
    return <Typography>No photos found.</Typography>;
  }

  const reloadPhotos = () => setReload(reload + 1);

  // Kiểu xem thường: tất cả ảnh
  // Có photoId trên URL hoặc bật Advanced: kiểu xem từng ảnh (extra credit Lab 1)
  const stepper = advanced || Boolean(photoId);
  if (!stepper) {
    return (
      <div>
        {photos.map((photo) => (
          <PhotoCard key={photo._id} photo={photo} onCommentAdded={reloadPhotos} />
        ))}
      </div>
    );
  }

  // Bật Advanced mà URL chưa có photoId: chuyển sang ảnh có trong #hash, hoặc ảnh đầu tiên
  if (!photoId) {
    const firstId = hash ? hash.slice(1) : photos[0]._id;
    return <Navigate replace to={`/photos/${userId}/${firstId}`} />;
  }

  const index = photos.findIndex((photo) => photo._id === photoId);
  if (index === -1) {
    return <Typography>Photo not found.</Typography>;
  }
  const prev = photos[index - 1];
  const next = photos[index + 1];

  return (
    <div>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Button
          variant="outlined"
          disabled={!prev}
          onClick={() => navigate(`/photos/${userId}/${prev._id}`)}
        >
          Previous
        </Button>
        <Typography>
          {index + 1} / {photos.length}
        </Typography>
        <Button
          variant="outlined"
          disabled={!next}
          onClick={() => navigate(`/photos/${userId}/${next._id}`)}
        >
          Next
        </Button>
      </Box>
      <PhotoCard photo={photos[index]} onCommentAdded={reloadPhotos} />
    </div>
  );
}

export default UserPhotos;
