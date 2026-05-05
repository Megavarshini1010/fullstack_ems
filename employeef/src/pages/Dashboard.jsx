import React, { useEffect, useState } from "react";
import {
  Box, Grid, Paper, Typography, Skeleton, Avatar,
} from "@mui/material";
import PeopleRoundedIcon    from "@mui/icons-material/PeopleRounded";
import BusinessRoundedIcon  from "@mui/icons-material/BusinessRounded";
import BadgeRoundedIcon     from "@mui/icons-material/BadgeRounded";
import DashboardLayout      from "../layout/DashboardLayout";
import EmployeeService      from "../api/services/employeeService"; // ✅ default
import DepartmentService    from "../api/services/deptService";     // ✅ default
import RoleService          from "../api/services/roleService";     // ✅ default

const CARDS = [
  {
    key:   "employees",
    label: "Total Employees",
    Icon:  PeopleRoundedIcon,
    grad:  "linear-gradient(135deg, #EA580C 0%, #9A3412 100%)",
    light: "#FFF7ED",
    text:  "#9A3412",
  },
  {
    key:   "departments",
    label: "Departments",
    Icon:  BusinessRoundedIcon,
    grad:  "linear-gradient(135deg, #0284C7 0%, #0C4A6E 100%)",
    light: "#F0F9FF",
    text:  "#0369A1",
  },
  {
    key:   "roles",
    label: "Roles",
    Icon:  BadgeRoundedIcon,
    grad:  "linear-gradient(135deg, #16A34A 0%, #14532D 100%)",
    light: "#F0FDF4",
    text:  "#15803D",
  },
];

function StatCard({ label, Icon, grad, light, text, value, loading }) {
  return (
    <Paper
      elevation={0}
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        p: 3,
        display: "flex",
        alignItems: "center",
        gap: 2.5,
        transition: "transform 0.18s ease, box-shadow 0.18s ease",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.10)",
        },
      }}
    >
      <Avatar
        sx={{
          width: 56, height: 56, borderRadius: 2.5,
          background: grad,
          boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
        }}
      >
        <Icon sx={{ fontSize: 28, color: "#fff" }} />
      </Avatar>

      <Box>
        <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500, mb: 0.3 }}>
          {label}
        </Typography>
        {loading ? (
          <Skeleton width={60} height={44} sx={{ borderRadius: 1 }} />
        ) : (
          <Typography
            variant="h4"
            sx={{ fontWeight: 800, color: "#1C1917", lineHeight: 1.1 }}
          >
            {value}
          </Typography>
        )}
      </Box>
    </Paper>
  );
}

export default function Dashboard() {
  const [counts,  setCounts]  = useState({ employees: 0, departments: 0, roles: 0 });
  const [loading, setLoading] = useState(true);

 useEffect(() => {
  (async () => {
    try {
      const [emp, dept, role] = await Promise.all([
        EmployeeService.getAll(),    
        DepartmentService.getAll(),  
        RoleService.getAll(),        
      ]);

      setCounts({
        // EmployeeService.getAll() returns { content, totalPages, totalElements }
        employees:   emp.totalElements ?? 0,

        // DepartmentService.getAll() returns axios response → res.data is array
        departments: dept.data?.length ?? 0,

        // RoleService.getAll() returns mapped array directly
        roles:       role.length ?? 0,
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  })();
}, []);

  return (
    <DashboardLayout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "#1C1917" }}>
          Dashboard
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.3 }}>
          Here's a snapshot of your employee management system.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {CARDS.map((card) => (
          <Grid item xs={12} sm={6} md={4} key={card.key}>
            <StatCard
              {...card}
              value={counts[card.key]}
              loading={loading}
            />
          </Grid>
        ))}
      </Grid>
    </DashboardLayout>
  );
}