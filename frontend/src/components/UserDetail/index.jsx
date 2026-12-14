import React, { useEffect, useState } from "react";
import { Button, Card, CardContent, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setUser(null);
    setError("");
    fetchModel(`/user/${userId}`)
      .then(setUser)
      .catch((err) => setError(err.message));
  }, [userId]);

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }
  if (!user) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h4">
          {user.first_name} {user.last_name}
        </Typography>
        <Typography color="text.secondary">
          {user.occupation} · {user.location}
        </Typography>
        <Typography sx={{ my: 2 }}>{user.description}</Typography>
        <Button component={Link} to={`/photos/${user._id}`} variant="contained">
          View photos
        </Button>
      </CardContent>
    </Card>
  );
}

export default UserDetail;
