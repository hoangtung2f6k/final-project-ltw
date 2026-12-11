import React, { useState } from "react";
import { Alert, Box, Button, Paper, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";

export default function UploadPhoto() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!file) return setError("Choose an image first.");
    const form = new FormData();
    form.append("uploadedphoto", file);
    setSending(true);
    try {
      await apiRequest("/photos/new", { method: "POST", body: form });
      navigate(`/photos/${user._id}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Paper component="form" onSubmit={submit} sx={{ m: 2, p: 3, maxWidth: 560 }}>
      <Typography variant="h5" gutterBottom>Add a photo</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>The uploaded photo will appear on your profile.</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Box sx={{ mb: 2 }}>
        <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      </Box>
      <Button type="submit" variant="contained" disabled={sending}>{sending ? "Uploading…" : "Upload photo"}</Button>
    </Paper>
  );
}
