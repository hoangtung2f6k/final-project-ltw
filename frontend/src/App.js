import "./App.css";
import React, { useState } from "react";
import { Grid, Paper, Typography } from "@mui/material";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import LoginRegister from "./components/LoginRegister";
import UploadPhoto from "./components/UploadPhoto";
import RequireAuth from "./components/RequireAuth";
import { AuthProvider, useAuth } from "./context/AuthContext";

function PhotoAppShell() {
  const { user, loading } = useAuth();
  const [advancedFeatures, setAdvancedFeatures] = useState(
    /^\/photos\/[^/]+\/[^/]+/.test(window.location.pathname)
  );
  const protectedPage = (element) => <RequireAuth>{element}</RequireAuth>;

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}><TopBar advancedFeatures={advancedFeatures} onToggleAdvanced={setAdvancedFeatures} /></Grid>
      <div className="main-topbar-buffer" />
      <Grid item sm={3}>
        {user && <Paper className="main-grid-item"><UserList /></Paper>}
      </Grid>
      <Grid item xs={12} sm={user ? 9 : 12}>
        <Paper className="main-grid-item">
          {loading ? <Typography sx={{ p: 2 }}>Checking your login…</Typography> : (
            <Routes>
              <Route path="/login" element={user ? <Navigate to={`/users/${user._id}`} replace /> : <LoginRegister />} />
              <Route path="/" element={user ? <Navigate to={`/users/${user._id}`} replace /> : <Navigate to="/login" replace />} />
              <Route path="/users" element={protectedPage(<UserList />)} />
              <Route path="/users/:userId" element={protectedPage(<UserDetail />)} />
              <Route path="/photos/:userId" element={protectedPage(<UserPhotos advancedFeatures={advancedFeatures} />)} />
              <Route path="/photos/:userId/:photoId" element={protectedPage(<UserPhotos advancedFeatures={advancedFeatures} />)} />
              <Route path="/comments/:userId" element={protectedPage(<UserComments advancedFeatures={advancedFeatures} />)} />
              <Route path="/upload" element={protectedPage(<UploadPhoto />)} />
              <Route path="*" element={user ? <Navigate to={`/users/${user._id}`} replace /> : <Navigate to="/login" replace />} />
            </Routes>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
}

export default function App() {
  return <Router><AuthProvider><PhotoAppShell /></AuthProvider></Router>;
}
