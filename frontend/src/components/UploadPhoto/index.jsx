import React, { useState } from "react";
import { Alert, Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

import { uploadFile } from "../../lib/fetchModelData";

// Final Problem 3: trang "Add Photo"
function UploadPhoto({ user }) {
  const navigate = useNavigate();
  const [file, setFile] = useState(null); // file người dùng đã chọn
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    // FormData = "phong bì" để gửi file lên server. Tên trường "uploadedphoto"
    // phải trùng với upload.single("uploadedphoto") ở backend.
    const formData = new FormData();
    if (file) formData.append("uploadedphoto", file);

    try {
      await uploadFile("/photos/new", formData);
      navigate(`/photos/${user._id}`); // xong thì mở trang ảnh của mình để thấy ảnh mới
    } catch (err) {
      setError(err.message); // vd: No file uploaded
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
