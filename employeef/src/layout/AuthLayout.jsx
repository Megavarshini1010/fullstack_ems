import React from "react";
import { Box } from "@mui/material";
import bgimage from "../assets/vectorbg.jpg";

const AuthLayout = ({ children }) => {
  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        width: "100vw",
        overflow: "hidden", // ✅ removes both scrollbars
        // ✅ removes the /> text — that was coming from index.html or App.jsx root element
        "& *": { boxSizing: "border-box" },
      }}
    >
      {/* Left Side: Image */}
      <Box
        sx={{
          flex: 1,
          display: { xs: "none", md: "flex" },
          overflow: "hidden", // ✅ prevents image overflow
        }}
      >
        <img
          src={bgimage}
          alt="Login Background"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block", // ✅ removes inline image gap at bottom
          }}
        />
      </Box>

      {/* Right Side: Form */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
          padding: "20px",
          overflow: "hidden",
          minWidth: { xs: "100vw", md: "unset" },
        }}
      >
        <Box sx={{ width: "100%", maxWidth: "420px" }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default AuthLayout;