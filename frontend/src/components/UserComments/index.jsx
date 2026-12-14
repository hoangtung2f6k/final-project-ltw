import React, { useEffect, useState } from "react";
import { Card, CardActionArea, CardContent, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";

import fetchModel from "../../lib/fetchModelData";

function UserComments() {
  const { userId } = useParams();
  const [comments, setComments] = useState(null); // null = đang tải

  useEffect(() => {
    setComments(null);
    fetchModel(`/commentsOfUser/${userId}`)
      .then(setComments)
      .catch(() => setComments([]));
  }, [userId]);

  if (comments === null) {
    return <Typography>Loading...</Typography>;
  }
  if (comments.length === 0) {
    return <Typography>No comments found.</Typography>;
  }

  return (
    <div>
      {comments.map((item) => (
        <Card key={item._id} variant="outlined" sx={{ mb: 2 }}>
          {/* Bấm vào: sang trang ảnh của chủ ảnh, cuộn tới đúng ảnh nhờ #photoId */}
          <CardActionArea component={Link} to={`/photos/${item.photo_owner_id}#${item.photo_id}`}>
            <CardContent sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <img
                src={`/images/${item.file_name}`}
                alt={item.file_name}
                width={80}
                height={80}
                style={{ objectFit: "cover" }}
              />
              <Typography>{item.comment}</Typography>
            </CardContent>
          </CardActionArea>
        </Card>
      ))}
    </div>
  );
}

export default UserComments;
