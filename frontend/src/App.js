import "./App.css";

import React, { useState } from "react";
import { Grid, Paper } from "@mui/material";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import LoginRegister from "./components/LoginRegister";
import UploadPhoto from "./components/UploadPhoto";

const App = () => {
  // user = người đang đăng nhập, null = chưa đăng nhập.
  // Lấy lại từ localStorage để bấm F5 (tải lại trang) không bị đăng xuất.
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  // Checkbox "Enable Advanced Features" (extra credit Lab 1)
  const [advanced, setAdvanced] = useState(false);

  return (
    <Router>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar
            user={user}
            setUser={setUser}
            advanced={advanced}
            onToggleAdvanced={setAdvanced}
          />
        </Grid>

        {/* Chưa đăng nhập thì không hiện danh sách user bên trái */}
        {user && (
          <Grid item xs={12} sm={3}>
            <Paper className="main-grid-item">
              <UserList />
            </Paper>
          </Grid>
        )}

        <Grid item xs={12} sm={user ? 9 : 12}>
          <Paper className="main-grid-item">
            {user ? (
              // ĐÃ đăng nhập: các trang bình thường
              <Routes>
                <Route path="/users/:userId" element={<UserDetail />} />
                <Route path="/photos/:userId" element={<UserPhotos advanced={advanced} />} />
                <Route
                  path="/photos/:userId/:photoId"
                  element={<UserPhotos advanced={advanced} />}
                />
                <Route path="/comments/:userId" element={<UserComments />} />
                <Route path="/upload" element={<UploadPhoto user={user} />} />
                {/* Đường dẫn khác (kể cả /login): về trang chi tiết của chính mình */}
                <Route path="*" element={<Navigate to={`/users/${user._id}`} replace />} />
              </Routes>
            ) : (
              // CHƯA đăng nhập: mọi đường dẫn đều chuyển về /login
              <Routes>
                <Route path="/login" element={<LoginRegister setUser={setUser} />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Router>
  );
};

export default App;
