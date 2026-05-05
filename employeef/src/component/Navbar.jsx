import React, { useState, useRef, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import LogoutIcon from "@mui/icons-material/Logout";
import { useNavigate } from "react-router-dom";

const Navbar = ({
  sidebarWidth = 240,
  user = { name: "mega1010", email: "mega1010@citpl.in", role: "ADMIN" },
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  const navigate = useNavigate(); // ✅ for redirect after sign out

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ✅ Sign out handler
  const handleSignOut = () => {
    // Clear any auth tokens / session storage
    localStorage.removeItem("token");       // adjust key to whatever you store
    sessionStorage.removeItem("token");     // adjust if you use sessionStorage
    setOpen(false);
    navigate("/login");                     // adjust to your login route
  };

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: sidebarWidth,
        right: 0,
        height: 64,
        bgcolor: "#fff",
        borderBottom: "1px solid #f1f5f9",
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        px: 3,
        zIndex: 1100,
        transition: "left 0.25s ease",
      }}
    >
      <Box ref={ref} sx={{ position: "relative" }}>
        {/* Profile button */}
        <Box
          onClick={() => setOpen((p) => !p)}
          sx={{
            display: "flex", alignItems: "center", gap: 1,
            bgcolor: "#f97316", color: "#fff",
            px: 2.5, py: 1,
            borderRadius: "12px",
            cursor: "pointer",
            userSelect: "none",
            "&:hover": { bgcolor: "#ea580c" },
            transition: "background 0.15s",
          }}
        >
          <PersonIcon sx={{ fontSize: 18 }} />
          <Typography sx={{ fontWeight: 600, fontSize: "0.875rem", color: "#fff" }}>
            Profile
          </Typography>
          {open
            ? <KeyboardArrowUpIcon sx={{ fontSize: 18 }} />
            : <KeyboardArrowDownIcon sx={{ fontSize: 18 }} />
          }
        </Box>

        {/* Dropdown */}
        {open && (
          <Box
            sx={{
              position: "absolute",
              top: "calc(100% + 10px)",
              right: 0,
              bgcolor: "#fff",
              borderRadius: "16px",
              boxShadow: "0 12px 40px rgba(0,0,0,0.13)",
              minWidth: 260,
              overflow: "hidden",
              zIndex: 1300,
            }}
          >
            {[
              { icon: <PersonIcon sx={{ color: "#f97316" }} />,             label: "NAME",  value: user.name  },
              { icon: <EmailIcon sx={{ color: "#f97316" }} />,              label: "EMAIL", value: user.email },
              { icon: <AdminPanelSettingsIcon sx={{ color: "#f97316" }} />, label: "ROLE",  value: user.role  },
            ].map((row, i) => (
              <Box
                key={i}
                sx={{
                  display: "flex", alignItems: "center", gap: 2,
                  px: 2.5, py: 1.6,
                  bgcolor: "#fff8f3",
                  mb: "2px",
                }}
              >
                <Box
                  sx={{
                    width: 40, height: 40,
                    borderRadius: "10px",
                    bgcolor: "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 2px 8px rgba(249,115,22,0.1)",
                    flexShrink: 0,
                  }}
                >
                  {row.icon}
                </Box>
                <Box>
                  <Typography sx={{ fontSize: "0.68rem", color: "#94a3b8", fontWeight: 600, letterSpacing: "0.05em" }}>
                    {row.label}
                  </Typography>
                  <Typography sx={{ fontSize: "0.875rem", fontWeight: 700, color: "#1e293b" }}>
                    {row.value}
                  </Typography>
                </Box>
              </Box>
            ))}

            {/* ✅ Sign Out — now calls handleSignOut */}
            <Box
              onClick={handleSignOut}
              sx={{
                display: "flex", alignItems: "center", gap: 1.5,
                px: 2.5, py: 1.6,
                cursor: "pointer",
                "&:hover": { bgcolor: "#fff7ed" },
                transition: "background 0.15s",
              }}
            >
              <LogoutIcon sx={{ fontSize: 20, color: "#f97316" }} />
              <Typography sx={{ fontWeight: 600, fontSize: "0.875rem", color: "#f97316" }}>
                Sign Out
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default Navbar;