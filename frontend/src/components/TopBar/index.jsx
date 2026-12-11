import React, { useEffect, useState } from "react";
import { AppBar, Button, Checkbox, FormControlLabel, Toolbar, Typography } from "@mui/material";
import { Link as RouterLink, useMatch, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { useAuth } from "../../context/AuthContext";
import "./styles.css";

function TopBar({ advancedFeatures, onToggleAdvanced }) {
  const { user: loggedInUser, logout } = useAuth();
  const navigate = useNavigate();
  const userDetailMatch = useMatch("/users/:userId");
  const userPhotosMatch = useMatch("/photos/:userId/*");
  const commentsMatch = useMatch("/comments/:userId");
  const [viewedUser, setViewedUser] = useState(null);
  const match = userDetailMatch || userPhotosMatch || commentsMatch;
  const userId = match ? match.params.userId : null;

  useEffect(() => {
    if (!userId) {
      setViewedUser(null);
      return;
    }
    fetchModel(`/user/${userId}`).then(setViewedUser).catch(() => setViewedUser(null));
  }, [userId]);

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  let contextText = "";
  if (viewedUser) {
    if (userPhotosMatch) contextText = `Photos of ${viewedUser.first_name} ${viewedUser.last_name}`;
    else if (commentsMatch) contextText = `Comments of ${viewedUser.first_name} ${viewedUser.last_name}`;
    else contextText = `${viewedUser.first_name} ${viewedUser.last_name}`;
  }

  return (
    <AppBar className="topbar-appBar" position="static">
      <Toolbar sx={{ display: "flex", justifyContent: "space-between", gap: 1, width: "100%", flexWrap: "wrap", py: 1 }}>
        <Typography variant="h6" color="inherit">Nghiêm Xuân Hoàng Tùng</Typography>
        {loggedInUser ? (
          <>
            <Typography color="inherit">Hi {loggedInUser.first_name}</Typography>
            <Button component={RouterLink} to="/upload" color="inherit">Add Photo</Button>
            <Button onClick={handleLogout} color="inherit">Logout</Button>
            <FormControlLabel
              control={<Checkbox checked={advancedFeatures} onChange={(event) => onToggleAdvanced(event.target.checked)} sx={{ color: "inherit", "&.Mui-checked": { color: "inherit" } }} />}
              label="Enable Advanced Features"
            />
          </>
        ) : <Typography color="inherit">Please Login</Typography>}
        {contextText && <Typography color="inherit">{contextText}</Typography>}
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
