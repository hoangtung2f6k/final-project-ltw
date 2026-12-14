import React, { useEffect, useState } from "react";
import { AppBar, Button, Checkbox, FormControlLabel, Toolbar, Typography } from "@mui/material";
import { Link, useMatch, useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel, { postModel } from "../../lib/fetchModelData";

// Props từ App: user (người đang đăng nhập), setUser (để logout), advanced + onToggleAdvanced (checkbox)
function TopBar({ user, setUser, advanced, onToggleAdvanced }) {
  const navigate = useNavigate();

  // ---- Phần chữ ngữ cảnh bên phải (giống Lab 2) ----
  const detailMatch = useMatch("/users/:userId");
  const photosMatch = useMatch("/photos/:userId/*"); // khớp cả /photos/:userId/:photoId
  const commentsMatch = useMatch("/comments/:userId");
  const [viewedUser, setViewedUser] = useState(null);

  const match = detailMatch || photosMatch || commentsMatch;
  const userId = match ? match.params.userId : null;

  const loggedIn = Boolean(user);
  useEffect(() => {
    setViewedUser(null);
    if (!userId || !loggedIn) return; // chưa đăng nhập thì gọi cũng bị 401, nên bỏ qua
    fetchModel(`/user/${userId}`)
      .then(setViewedUser)
      .catch(() => setViewedUser(null));
  }, [userId, loggedIn]);

  let context = "";
  if (viewedUser) {
    const name = `${viewedUser.first_name} ${viewedUser.last_name}`;
    if (photosMatch) context = `Photos of ${name}`;
    else if (commentsMatch) context = `Comments of ${name}`;
    else context = name;
  }

  // ---- Checkbox Advanced Features (extra credit Lab 1) ----
  function handleToggle(event) {
    const checked = event.target.checked;
    onToggleAdvanced(checked);
    // Tắt tính năng khi đang xem từng ảnh thì quay về trang danh sách ảnh
    if (!checked && photosMatch) {
      navigate(`/photos/${photosMatch.params.userId}`);
    }
  }

  // ---- Logout (Final Problem 1) ----
  async function handleLogout() {
    try {
      await postModel("/admin/logout", {});
    } catch (error) {
      // server báo lỗi cũng không sao: phía dưới vẫn xoá token
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null); // App thấy user = null -> chỉ còn trang /login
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
            <FormControlLabel
              control={
                <Checkbox
                  checked={advanced}
                  onChange={handleToggle}
                  sx={{ color: "white", "&.Mui-checked": { color: "white" } }}
                />
              }
              label="Enable Advanced Features"
            />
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
