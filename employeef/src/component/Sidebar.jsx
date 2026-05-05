import React, { useState } from "react";
import { Box, Typography, IconButton, Collapse, Tooltip } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import ApartmentIcon from "@mui/icons-material/Apartment";
import BadgeIcon from "@mui/icons-material/Badge";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import MenuIcon from "@mui/icons-material/Menu";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { useLocation, useNavigate } from "react-router-dom";

const NexoraLogo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M3 3h4l10 14h4V21h-4L7 7H3V3z" fill="white" />
    <path d="M17 3h4v4h-4V3z" fill="white" opacity="0.7" />
    <path d="M3 17h4v4H3v-4z" fill="white" opacity="0.7" />
  </svg>
);

const ORG_PATHS = ["/employees", "/departments", "/roles"];

const tooltipSlotProps = {
  popper: {
    modifiers: [{ name: "offset", options: { offset: [0, -4] } }],
  },
  tooltip: {
    sx: {
      bgcolor: "white",
      color: "#d36013",
      fontSize: "0.75rem",
      border:"1px solid #d36013",
      fontWeight: 500,
      borderRadius: "8px",
      px: 1.2,
      py: 0.6,
      boxShadow: "0 4px 12px rgba(209, 98, 33, 0.18)",
    },
  },
};

const NavItem = ({ path, icon, label, sidebarOpen, navigate }) => {
  const location = useLocation();
  const active = location.pathname === path;

  return (
    <Tooltip
      title={!sidebarOpen ? label : ""}
      placement="right"
      arrow
      slotProps={tooltipSlotProps}
    >
      <Box
        onClick={() => navigate(path)}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 1.2,
          py: 1,
          borderRadius: "10px",
          cursor: "pointer",
          mb: 0.4,
          bgcolor: active ? "#f97316" : "transparent",
          color: active ? "#fff" : "#291310",
          transition: "all 0.18s ease",
          whiteSpace: "nowrap",
          "& svg": { color: "inherit" },
          "&:hover": {
            bgcolor: active ? "#ea580c" : "#fff7ed",
            color: active ? "#fff" : "#f97316",
            transform: "translateX(3px)",
          },
        }}
      >
        {icon}
        {sidebarOpen && (
          <Typography sx={{ fontSize: "0.875rem", fontWeight: active ? 600 : 500, color: "inherit" }}>
            {label}
          </Typography>
        )}
      </Box>
    </Tooltip>
  );
};

const Sidebar = ({ open: sidebarOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isOrgActive = ORG_PATHS.includes(location.pathname);

  const [orgManualOpen, setOrgManualOpen] = useState(isOrgActive);
  const [orgManuallyClosed, setOrgManuallyClosed] = useState(false);

  const orgOpen = sidebarOpen && (orgManualOpen || (isOrgActive && !orgManuallyClosed));

  const handleOrgToggle = () => {
    if (!sidebarOpen) return;
    if (orgOpen) {
      setOrgManualOpen(false);
      setOrgManuallyClosed(true);
    } else {
      setOrgManualOpen(true);
      setOrgManuallyClosed(false);
    }
  };

  const handleToggle = () => {
    if (sidebarOpen) {
      setOrgManualOpen(false);
      setOrgManuallyClosed(false);
    }
    onToggle();
  };

  const orgItems = [
    { path: "/employees",   icon: <PeopleIcon fontSize="small" />,    label: "Employees"   },
    { path: "/departments", icon: <ApartmentIcon fontSize="small" />, label: "Departments" },
    { path: "/roles",       icon: <BadgeIcon fontSize="small" />,     label: "Roles"       },
  ];

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        height: "100vh",
        width: sidebarOpen ? 240 : 72,
        bgcolor: "#fff",
        borderRight: "1px solid #f1f5f9",
        boxShadow: "2px 0 12px rgba(0,0,0,0.06)",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.25s ease",
        zIndex: 1200,
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: sidebarOpen ? "flex-start" : "center",
          px: sidebarOpen ? 2 : 0,
          borderBottom: "1px solid #f1f5f9",
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: 36, height: 36,
            bgcolor: "#f97316",
            borderRadius: "10px",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <NexoraLogo />
        </Box>
        {sidebarOpen && (
          <Typography sx={{ ml: 1.5, fontWeight: 800, fontSize: "1.1rem", color: "#f97316", letterSpacing: "-0.3px", whiteSpace: "nowrap" }}>
            Nexora
          </Typography>
        )}
      </Box>

      {/* Menu */}
      <Box sx={{ flex: 1, p: "12px 10px", overflowY: "auto", overflowX: "hidden" }}>
        <NavItem path="/dashboard" icon={<DashboardIcon fontSize="small" />} label="Dashboard" sidebarOpen={sidebarOpen} navigate={navigate} />

        {/* Organization group */}
        <Tooltip
          title={!sidebarOpen ? "Organization" : ""}
          placement="right"
          arrow
          slotProps={tooltipSlotProps}
        >
          <Box
            onClick={handleOrgToggle}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              px: 1.2, py: 1,
              borderRadius: "10px",
              cursor: sidebarOpen ? "pointer" : "default",
              mb: 0.4,
              bgcolor: isOrgActive && !orgOpen ? "#f97316" : orgOpen ? "#fff7ed" : "transparent",
              color: isOrgActive && !orgOpen ? "#fff" : orgOpen ? "#f97316" : "#64748b",
              transition: "all 0.18s ease",
              "& svg": { color: "inherit" },
              "&:hover": {
                bgcolor: isOrgActive && !orgOpen ? "#ea580c" : "#fff7ed",
                color: isOrgActive && !orgOpen ? "#fff" : "#f97316",
              },
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <BusinessCenterIcon fontSize="small" />
              {sidebarOpen && (
                <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "inherit", whiteSpace: "nowrap" }}>
                  Organization
                </Typography>
              )}
            </Box>
            {sidebarOpen && (orgOpen
              ? <ExpandLessIcon sx={{ fontSize: 18 }} />
              : <ExpandMoreIcon sx={{ fontSize: 18 }} />
            )}
          </Box>
        </Tooltip>

        <Collapse in={orgOpen} timeout={200}>
          <Box sx={{ ml: 1.5, pl: 1.5, borderLeft: "2px solid #fed7aa", mb: 0.5 }}>
            {orgItems.map((item) => (
              <NavItem key={item.path} {...item} sidebarOpen={sidebarOpen} navigate={navigate} />
            ))}
          </Box>
        </Collapse>

        <NavItem path="/hierarchy" icon={<AccountTreeIcon fontSize="small" />} label="Hierarchy" sidebarOpen={sidebarOpen} navigate={navigate} />
      </Box>

      {/* Footer toggle */}
      <Box
        sx={{
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderTop: "1px solid #f1f5f9",
          flexShrink: 0,
        }}
      >
        <IconButton
          onClick={handleToggle}
          sx={{ bgcolor: "#fff7ed", width: 34, height: 34, "&:hover": { bgcolor: "#fed7aa" } }}
        >
          <MenuIcon sx={{ color: "#f97316", fontSize: 18 }} />
        </IconButton>
      </Box>
    </Box>
  );
};

export default Sidebar;