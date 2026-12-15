import React, { useState } from "react";
import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

import { postModel } from "../../lib/fetchModelData";

const emptyRegister = {
  login_name: "",
  password: "",
  password2: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

function LoginRegister({ setUser }) {
  const navigate = useNavigate();

  const [login, setLogin] = useState({ login_name: "", password: "" });
  const [loginError, setLoginError] = useState("");

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLogin((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError("");
    try {
      const data = await postModel("/admin/login", login);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data));
      setUser(data);
      navigate(`/users/${data._id}`);
    } catch (error) {
      setLoginError(error.message);
    }
  };

  const [register, setRegister] = useState(emptyRegister);
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegister((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setRegisterError("");
    setRegisterSuccess("");
    if (register.password !== register.password2) {
      setRegisterError("The two passwords do not match");
      return;
    }
    try {
      await postModel("/user", register);
      setRegisterSuccess("Account created! You can log in now.");
      setRegister(emptyRegister);
    } catch (error) {
      setRegisterError(error.message);
    }
  };

  return (
    <Box sx={{ maxWidth: 500, mx: "auto" }}>
      <Typography variant="h5">Login</Typography>
      <form onSubmit={handleLogin}>
        <TextField label="Login name" name="login_name" value={login.login_name}
          onChange={handleLoginChange} fullWidth margin="dense" />
        <TextField label="Password" name="password" type="password" value={login.password}
          onChange={handleLoginChange} fullWidth margin="dense" />
        {loginError && <Alert severity="error">{loginError}</Alert>}
        <Button type="submit" variant="contained" sx={{ mt: 1 }}>
          Login
        </Button>
      </form>

      <Typography variant="h5" sx={{ mt: 4 }}>
        Register
      </Typography>
      <form onSubmit={handleRegister}>
        <TextField label="Login name *" name="login_name" value={register.login_name}
          onChange={handleRegisterChange} fullWidth margin="dense" />
        <TextField label="Password *" name="password" type="password" value={register.password}
          onChange={handleRegisterChange} fullWidth margin="dense" />
        <TextField label="Confirm password *" name="password2" type="password"
          value={register.password2} onChange={handleRegisterChange} fullWidth margin="dense" />
        <TextField label="First name *" name="first_name" value={register.first_name}
          onChange={handleRegisterChange} fullWidth margin="dense" />
        <TextField label="Last name *" name="last_name" value={register.last_name}
          onChange={handleRegisterChange} fullWidth margin="dense" />
        <TextField label="Location" name="location" value={register.location}
          onChange={handleRegisterChange} fullWidth margin="dense" />
        <TextField label="Description" name="description" value={register.description}
          onChange={handleRegisterChange} fullWidth margin="dense" />
        <TextField label="Occupation" name="occupation" value={register.occupation}
          onChange={handleRegisterChange} fullWidth margin="dense" />
        {registerError && <Alert severity="error">{registerError}</Alert>}
        {registerSuccess && <Alert severity="success">{registerSuccess}</Alert>}
        <Button type="submit" variant="contained" sx={{ mt: 1 }}>
          Register Me
        </Button>
      </form>
    </Box>
  );
}

export default LoginRegister;
