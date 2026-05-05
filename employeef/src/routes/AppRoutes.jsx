import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { CircularProgress, Box } from "@mui/material";

const Login      = lazy(() => import("../pages/Login"));
const Dashboard  = lazy(() => import("../pages/Dashboard"));
const Employees  = lazy(() => import("../pages/Employee"));
const Departments= lazy(() => import("../pages/Department"));
const Roles      = lazy(() => import("../pages/Role"));
const Hierarchy  = lazy(() => import("../pages/Hierarchy"));

const Loader = () => (
  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
    <CircularProgress sx={{ color: "#C2410C" }} />
  </Box>
);

const AppRoutes = () => (
  <Suspense fallback={<Loader />}>
    <Routes>
      <Route path="/"       element={<Navigate to="/login" replace />} />
      <Route path="/login"  element={<Login />} />

      <Route path="/dashboard"  element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/employees"  element={<ProtectedRoute><Employees /></ProtectedRoute>} />
      <Route path="/departments"element={<ProtectedRoute><Departments /></ProtectedRoute>} />
      <Route path="/roles"      element={<ProtectedRoute><Roles /></ProtectedRoute>} />
      <Route path="/hierarchy"  element={<ProtectedRoute><Hierarchy /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </Suspense>
);

export default AppRoutes;