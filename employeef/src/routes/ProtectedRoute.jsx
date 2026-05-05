import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import AuthService from "../api/services/authService";
import { CircularProgress, Box } from "@mui/material";

const ProtectedRoute = ({ children }) => {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    try {
      const isAuth = AuthService.isAuthenticated();
      setStatus(isAuth ? "auth" : "unauth");
    } catch (err) {
      console.error("ProtectedRoute error:", err);
      setStatus("unauth");
    }
  }, []);

  if (status === "checking") {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
        }}
      >
        <CircularProgress sx={{ color: "#C2410C" }} />
      </Box>
    );
  }

  if (status === "unauth") {
    return <Navigate to="/login" replace />;
  }

  // status === "auth"
  return children ?? null;
};

export default ProtectedRoute;