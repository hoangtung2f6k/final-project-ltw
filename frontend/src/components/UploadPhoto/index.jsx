import React, { useState } from "react";
import { Alert, Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

import { uploadFile } from "../../lib/fetchModelData";

function UploadPhoto({ user }) {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const formData = new FormData();
    if (file) formData.append("uploadedphoto", file);

    try {
      await uploadFile("/photos/new", formData);
      navigate(`/photos/${user._id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Typography variant="h5" gutterBottom>
        Add Photo
      </Typography>
      <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files[0])} />
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      <div>
        <Button type="submit" variant="contained" sx={{ mt: 2 }}>
          Upload
        </Button>
      </div>
    </form>
  );
}

export default UploadPhoto;
