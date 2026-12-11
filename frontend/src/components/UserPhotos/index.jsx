import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardContent, CardMedia, Divider, TextField, Typography } from "@mui/material";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import fetchModel, { BASE_URL, apiRequest } from "../../lib/fetchModelData";
import "./styles.css";

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function PhotoCard({ photo }) {
  const [comments, setComments] = useState(photo.comments || []);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => setComments(photo.comments || []), [photo.comments]);

  async function submitComment(event) {
    event.preventDefault();
    setError("");
    if (!text.trim()) return setError("Write a comment before submitting.");
    setSending(true);
    try {
      const addedComment = await apiRequest(`/commentsOfPhoto/${photo._id}`, {
        method: "POST",
        body: { comment: text.trim() },
      });
      setComments((current) => [...current, addedComment]);
      setText("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Card id={photo._id} variant="outlined">
      <CardMedia component="img" image={`${BASE_URL}/images/${photo.file_name}`} alt={photo.file_name}
        sx={{ maxHeight: 450, objectFit: "contain", backgroundColor: "#f5f5f5" }} />
      <CardContent>
        <Typography variant="caption" color="text.secondary">Posted: {formatDateTime(photo.date_time)}</Typography>
        <Divider sx={{ my: 1.5 }} />
        <Typography variant="subtitle1" sx={{ fontWeight: "bold", mb: 1 }}>Comments</Typography>
        {comments.length ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            {comments.map((comment) => (
              <Box key={comment._id} sx={{ p: 1.5, borderRadius: 1, backgroundColor: "#f9f9f9" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, mb: 0.5 }}>
                  <Typography component={Link} to={`/users/${comment.user?._id}`} variant="subtitle2"
                    sx={{ textDecoration: "none", color: "primary.main", fontWeight: "bold" }}>
                    {comment.user ? `${comment.user.first_name} ${comment.user.last_name}` : "User"}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">{formatDateTime(comment.date_time)}</Typography>
                </Box>
                <Typography variant="body2">{comment.comment}</Typography>
              </Box>
            ))}
          </Box>
        ) : <Typography variant="body2" color="text.secondary">No comments yet.</Typography>}

        <Box component="form" onSubmit={submitComment} sx={{ mt: 2, display: "flex", alignItems: "flex-start", gap: 1 }}>
          <TextField label="Add a comment" value={text} onChange={(event) => setText(event.target.value)}
            size="small" fullWidth multiline maxRows={3} />
          <Button type="submit" variant="contained" disabled={sending}>{sending ? "Sending…" : "Comment"}</Button>
        </Box>
        {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
      </CardContent>
    </Card>
  );
}

function UserPhotos({ advancedFeatures }) {
  const { userId, photoId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [user, setUser] = useState(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    setPhotos([]);
    setLoadError("");
    fetchModel(`/photosOfUser/${userId}`).then(setPhotos).catch((error) => setLoadError(error.message));
    fetchModel(`/user/${userId}`).then(setUser).catch(() => setUser(null));
  }, [userId]);

  useEffect(() => {
    if (!location.hash || !photos.length) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [location.hash, photos]);

  useEffect(() => {
    if (advancedFeatures && !photoId && photos.length) navigate(`/photos/${userId}/${photos[0]._id}`, { replace: true });
  }, [advancedFeatures, photoId, photos, userId, navigate]);

  useEffect(() => {
    if (!advancedFeatures && photoId) navigate(`/photos/${userId}`, { replace: true });
  }, [advancedFeatures, photoId, userId, navigate]);

  if (loadError) return <Alert severity="error" sx={{ m: 2 }}>{loadError}</Alert>;
  if (!photos.length) return <Box sx={{ p: 2 }}><Typography variant="h6" color="text.secondary">No photos found.</Typography></Box>;

  const title = user && <Typography variant="h5">Photos of {user.first_name} {user.last_name}</Typography>;
  if (advancedFeatures) {
    const index = photos.findIndex((photo) => String(photo._id) === photoId);
    if (index < 0) return <Alert severity="error" sx={{ m: 2 }}>Photo not found.</Alert>;
    return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2, p: 1 }}>
        {title}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Button variant="contained" disabled={index === 0} onClick={() => navigate(`/photos/${userId}/${photos[index - 1]._id}`)}>Previous</Button>
          <Typography>Photo {index + 1} of {photos.length}</Typography>
          <Button variant="contained" disabled={index === photos.length - 1} onClick={() => navigate(`/photos/${userId}/${photos[index + 1]._id}`)}>Next</Button>
        </Box>
        <PhotoCard key={photos[index]._id} photo={photos[index]} />
      </Box>
    );
  }

  return <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 1 }}>{title}{photos.map((photo) => <PhotoCard key={photo._id} photo={photo} />)}</Box>;
}

export default UserPhotos;
