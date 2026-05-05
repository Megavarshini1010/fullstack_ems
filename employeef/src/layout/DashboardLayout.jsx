import React, { useState } from "react";
import { Box, Toolbar } from "@mui/material";
import Sidebar from "../component/Sidebar";
import Navbar  from "../component/Navbar";

const OPEN_W  = 240;
const CLOSE_W = 72;

const DashboardLayout = ({ children }) => {
  const [open, setOpen] = useState(true);
  const sw = open ? OPEN_W : CLOSE_W;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Sidebar open={open} onToggle={() => setOpen((p) => !p)} />
      <Box
        component="main"
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          ml: `${sw}px`,
          transition: "margin-left 0.25s ease",
          minWidth: 0,
        }}
      >
        <Navbar sidebarWidth={sw} />
        <Toolbar sx={{ minHeight: "64px !important" }} /> {/* spacer */}
        <Box sx={{ p: { xs: 2, md: 3 }, flex: 1 }}>{children}</Box>
      </Box>
    </Box>
  );
};

export default DashboardLayout;