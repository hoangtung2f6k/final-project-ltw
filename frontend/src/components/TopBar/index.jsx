import React, { useEffect, useState } from "react";
import { AppBar, Button, Toolbar, Typography } from "@mui/material";
import { Link, useMatch, useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel, { postModel } from "../../lib/fetchModelData";

function TopBar({ user, setUser }) {
  const navigate = useNavigate();

  const detailMatch = useMatch("/users/:userId");
  const photosMatch = useMatch("/photos/:userId");
  const [viewedUser, setViewedUser] = useState(null);

  const match = detailMatch || photosMatch;
  const userId = match ? match.params.userId : null;

  const loggedIn = Boolean(user);
  useEffect(() => {
    setViewedUser(null);
    if (!userId || !loggedIn) return;
    fetchModel(`/user/${userId}`)
      .then(setViewedUser)
      .catch(() => setViewedUser(null));
  }, [userId, loggedIn]);

  let context = "";
  if (viewedUser) {
    const name = `${viewedUser.first_name} ${viewedUser.last_name}`;
    if (photosMatch) context = `Photos of ${name}`;
    else context = name;
  }

  async function handleLogout() {
    try {
      await postModel("/admin/logout", {});
    } catch (error) {}
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  }

  return (
    <AppBar className="topbar-appBar" position="static">
      <Toolbar sx={{ justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
        <Typography variant="h6" color="inherit">
          Nghiêm Xuân Hoàng Tùng
        </Typography>

        <Typography variant="h6" color="inherit">
          {context}
        </Typography>

        {user ? (
          <div>
            <Typography component="span" sx={{ mr: 2 }}>
              Hi {user.first_name}
            </Typography>
            <Button color="inherit" component={Link} to="/upload">
              Add Photo
            </Button>
            <Button color="inherit" variant="outlined" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        ) : (
          <Typography color="inherit">Please Login</Typography>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
