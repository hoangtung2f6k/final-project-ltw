import React, { useState } from "react";
import { Alert, Box, Button, Divider, Paper, TextField, Typography } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";

const emptyRegistration = {
  login_name: "",
  password: "",
  confirmPassword: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

export default function LoginRegister() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [register, setRegister] = useState(emptyRegistration);
  const [registerMessage, setRegisterMessage] = useState(null);

  async function submitLogin(event) {
    event.preventDefault();
    setLoginError("");
    try {
      const user = await login(loginName, loginPassword);
      const destination = location.state?.from?.pathname || `/users/${user._id}`;
      navigate(destination, { replace: true });
    } catch (error) {
      setLoginError(error.message);
    }
  }

  function changeRegister(field) {
    return (event) => setRegister((current) => ({ ...current, [field]: event.target.value }));
  }

  async function submitRegistration(event) {
    event.preventDefault();
    setRegisterMessage(null);
    if (register.password !== register.confirmPassword) {
      setRegisterMessage({ type: "error", text: "The two passwords do not match." });
      return;
    }
    try {
      await apiRequest("/user", {
        method: "POST",
        body: {
          login_name: register.login_name,
          password: register.password,
          first_name: register.first_name,
          last_name: register.last_name,
          location: register.location,
          description: register.description,
          occupation: register.occupation,
        },
      });
      setRegister(emptyRegistration);
      setRegisterMessage({ type: "success", text: "Account created. You can now log in." });
    } catch (error) {
      setRegisterMessage({ type: "error", text: error.message });
    }
  }

  return (
    <Box sx={{ p: 2, display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
      <Paper component="form" onSubmit={submitLogin} sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>Log in</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>Use your login name and password.</Typography>
        {loginError && <Alert severity="error" sx={{ mb: 2 }}>{loginError}</Alert>}
        <TextField label="Login name" value={loginName} onChange={(event) => setLoginName(event.target.value)} required fullWidth margin="normal" autoComplete="username" />
        <TextField label="Password" type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} required fullWidth margin="normal" autoComplete="current-password" />
        <Button type="submit" variant="contained" sx={{ mt: 2 }}>Login</Button>
      </Paper>

      <Paper component="form" onSubmit={submitRegistration} sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>Create an account</Typography>
        <Typography color="text.secondary" sx={{ mb: 1 }}>Fields marked * are required.</Typography>
        <Divider sx={{ mb: 1 }} />
        {registerMessage && <Alert severity={registerMessage.type} sx={{ mb: 2 }}>{registerMessage.text}</Alert>}
        <TextField label="Login name" value={register.login_name} onChange={changeRegister("login_name")} required fullWidth margin="dense" autoComplete="username" />
        <TextField label="Password" type="password" value={register.password} onChange={changeRegister("password")} required fullWidth margin="dense" autoComplete="new-password" />
        <TextField label="Confirm password" type="password" value={register.confirmPassword} onChange={changeRegister("confirmPassword")} required fullWidth margin="dense" autoComplete="new-password" />
        <TextField label="First name" value={register.first_name} onChange={changeRegister("first_name")} required fullWidth margin="dense" />
        <TextField label="Last name" value={register.last_name} onChange={changeRegister("last_name")} required fullWidth margin="dense" />
        <TextField label="Location" value={register.location} onChange={changeRegister("location")} fullWidth margin="dense" />
        <TextField label="Occupation" value={register.occupation} onChange={changeRegister("occupation")} fullWidth margin="dense" />
        <TextField label="Description" value={register.description} onChange={changeRegister("description")} fullWidth margin="dense" multiline minRows={2} />
        <Button type="submit" variant="contained" sx={{ mt: 2 }}>Register Me</Button>
      </Paper>
    </Box>
  );
}
