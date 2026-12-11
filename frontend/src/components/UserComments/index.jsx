import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import fetchModel, { BASE_URL } from "../../lib/fetchModelData";

function UserComments({ advancedFeatures }) {
  const { userId } = useParams();
  const [comments, setComments] = useState([]);

  useEffect(() => {
    fetchModel(`/commentsOfUser/${userId}`)
      .then((data) => setComments(data))
      .catch(() => setComments([]));
  }, [userId]);

  if (comments.length === 0) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" color="text.secondary">
          No comments found.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, p: 1 }}>
      {comments.map((item) => (
        <Card
          key={item._id}
          variant="outlined"
          component={Link}
          to={
            advancedFeatures
              ? `/photos/${item.photo_owner_id}/${item.photo_id}`
              : `/photos/${item.photo_owner_id}#${item.photo_id}`
          }
          sx={{ textDecoration: "none" }}
        >
          <CardContent sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <img
              src={`${BASE_URL}/images/${item.file_name}`}
              alt={item.file_name}
              width={80}
              height={80}
              style={{ objectFit: "cover" }}
            />
            <Typography variant="body1" color="text.primary">
              {item.comment}
            </Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

export default UserComments;
