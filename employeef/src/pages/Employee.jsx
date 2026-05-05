import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Box, Button, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Skeleton,
  TextField, InputAdornment, Tooltip, Chip, Stack,
  CircularProgress, Menu, MenuItem, Badge, Divider, Select, FormControl,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import AddRoundedIcon                    from "@mui/icons-material/AddRounded";
import EditRoundedIcon                   from "@mui/icons-material/EditRounded";
import DeleteRoundedIcon                 from "@mui/icons-material/DeleteRounded";
import VisibilityRoundedIcon             from "@mui/icons-material/VisibilityRounded";
import FileUploadRoundedIcon             from "@mui/icons-material/FileUploadRounded";
import SearchRoundedIcon                 from "@mui/icons-material/SearchRounded";
import ClearRoundedIcon                  from "@mui/icons-material/ClearRounded";
import FilterListRoundedIcon             from "@mui/icons-material/FilterListRounded";
import SwapVertRoundedIcon               from "@mui/icons-material/SwapVertRounded";
import ArrowUpwardRoundedIcon            from "@mui/icons-material/ArrowUpwardRounded";
import ArrowDownwardRoundedIcon          from "@mui/icons-material/ArrowDownwardRounded";
import PeopleRoundedIcon                 from "@mui/icons-material/PeopleRounded";
import CheckCircleOutlineRoundedIcon     from "@mui/icons-material/CheckCircleOutlineRounded";
import ErrorOutlineRoundedIcon           from "@mui/icons-material/ErrorOutlineRounded";
import InfoOutlinedIcon                  from "@mui/icons-material/InfoOutlined";
import WarningAmberOutlinedIcon          from "@mui/icons-material/WarningAmberOutlined";
import BlockRoundedIcon                  from "@mui/icons-material/BlockRounded";
import { toast }                         from "react-toastify";
import DashboardLayout                   from "../layout/DashboardLayout";
import ConfirmDialog                     from "../component/ConfirmDialog";
import AddEmployeePage                   from "./AddEmployeeModal";
import EmployeeDetails                   from "./EmployeeDetails";
import DocUploadForm                     from "./DocUploadForm";
import { getEmployees, deactivateEmployee } from "../api/services/employeeService";
import { getDepartments }                from "../api/services/deptService";
import { getRoles }                      from "../api/services/roleService";

// ─── Orange MUI Theme ─────────────────────────────────────────────────────────
const orangeTheme = createTheme({
  palette: {
    primary: { main: "#ea580c", light: "#f97316", dark: "#c2410c", contrastText: "#fff" },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        containedPrimary: {
          background: "linear-gradient(90deg,#ea580c,#f97316)",
          boxShadow: "0 4px 14px rgba(234,88,12,0.4)",
          borderRadius: 8, fontWeight: 700,
          "&:hover": { background: "linear-gradient(90deg,#c2410c,#ea580c)" },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 8, backgroundColor: "#fff",
            "& fieldset": { borderColor: "#fed7aa" },
            "&:hover fieldset": { borderColor: "#f97316" },
            "&.Mui-focused fieldset": { borderColor: "#ea580c", borderWidth: 2 },
          },
          "& label.Mui-focused": { color: "#ea580c" },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: "#fff",
        },
      },
    },
  },
});

// ─── Toast helpers ────────────────────────────────────────────────────────────
const toastStyles = {
  success: { border:"1px solid #bbf7d0", borderLeft:"4px solid #16a34a", background:"#f0fdf4", color:"#166534", icon:<CheckCircleOutlineRoundedIcon sx={{ color:"#16a34a", fontSize:20 }} /> },
  error:   { border:"1px solid #fecaca", borderLeft:"4px solid #dc2626", background:"#fef2f2", color:"#991b1b", icon:<ErrorOutlineRoundedIcon sx={{ color:"#dc2626", fontSize:20 }} /> },
  warning: { border:"1px solid #fde68a", borderLeft:"4px solid #d97706", background:"#fffbeb", color:"#92400e", icon:<WarningAmberOutlinedIcon sx={{ color:"#d97706", fontSize:20 }} /> },
  info:    { border:"1px solid #bae6fd", borderLeft:"4px solid #0284c7", background:"#f0f9ff", color:"#075985", icon:<InfoOutlinedIcon sx={{ color:"#0284c7", fontSize:20 }} /> },
};
const showToast = (type, message) => {
  const s = toastStyles[type];
  toast(
    <Box sx={{ display:"flex", alignItems:"center", gap:1 }}>
      {s.icon}
      <Typography sx={{ fontSize:"0.85rem", fontWeight:600, color:s.color }}>{message}</Typography>
    </Box>,
    {
      style: { background:s.background, border:s.border, borderLeft:s.borderLeft, borderRadius:"10px", padding:"10px 14px", boxShadow:"0 4px 12px rgba(0,0,0,0.08)", minWidth:260 },
      progressStyle: { background:s.color },
      icon: false,
    }
  );
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const PAGE_SIZE    = 15;
const EMPTY_FILTER = { departmentId: "", roleId: "" };

/** Format numeric/string id → EMP001 */
const formatEmpId = (raw) => {
  if (!raw) return "—";
  // If already formatted like EMP001, return as-is
  if (typeof raw === "string" && raw.toUpperCase().startsWith("EMP")) return raw.toUpperCase();
  const num = parseInt(raw, 10);
  if (isNaN(num)) return String(raw);
  return `EMP${String(num).padStart(3, "0")}`;
};

// ─── Sort button ──────────────────────────────────────────────────────────────
function SortBtn({ dir, onClick }) {
  const Icon = dir === "asc"
    ? ArrowUpwardRoundedIcon
    : dir === "desc"
      ? ArrowDownwardRoundedIcon
      : SwapVertRoundedIcon;
  return (
    <IconButton size="small" onClick={onClick}
      sx={{ ml: 0.5, color: dir ? "#fff" : "rgba(255,255,255,0.6)", p: "2px" }}>
      <Icon sx={{ fontSize: 15 }} />
    </IconButton>
  );
}

// ─── Dept / Role Filter Menu ──────────────────────────────────────────────────
function FilterMenu({ anchorEl, onClose, departments, roles, filters, onApply }) {
  const [local, setLocal] = useState({ ...filters });

  const filteredRoles = local.departmentId
    ? roles.filter((r) => String(r.departmentId) === String(local.departmentId))
    : roles;

  const apply = () => { onApply(local); onClose(); };
  const reset = () => { setLocal(EMPTY_FILTER); onApply(EMPTY_FILTER); onClose(); };

  return (
    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={onClose}
      PaperProps={{
        sx: { p: 1.5, minWidth: 270, borderRadius: 3, boxShadow: "0 8px 28px rgba(234,88,12,0.15)", border: "1px solid #fed7aa" },
      }}>
      <Typography variant="caption" sx={{
        display: "block", fontWeight: 700, color: "#9A3412",
        mb: 1.5, px: 0.5, textTransform: "uppercase", letterSpacing: "0.06em",
      }}>
        Filter Employees
      </Typography>

      <TextField select fullWidth label="Department" size="small" sx={{ mb: 1.5 }}
        value={local.departmentId}
        onChange={(e) => setLocal({ departmentId: e.target.value, roleId: "" })}>
        <MenuItem value="">All Departments</MenuItem>
        {departments.map((d) => (
          <MenuItem key={d.id} value={d.id}>{d.departmentName}</MenuItem>
        ))}
      </TextField>

      <TextField select fullWidth label="Role" size="small" sx={{ mb: 2 }}
        value={local.roleId}
        disabled={!local.departmentId}
        onChange={(e) => setLocal((p) => ({ ...p, roleId: e.target.value }))}>
        <MenuItem value="">All Roles</MenuItem>
        {filteredRoles.map((r) => (
          <MenuItem key={r.id} value={r.id}>{r.roleName}</MenuItem>
        ))}
      </TextField>

      <Divider sx={{ mb: 1.5, borderColor: "#fed7aa" }} />

      <Stack direction="row" spacing={1} justifyContent="flex-end">
        <Button size="small" onClick={reset}
          sx={{ color: "#9A3412", fontWeight: 600, "&:hover": { bgcolor: "#FFF7ED" } }}>
          Reset
        </Button>
        <Button size="small" variant="contained" onClick={apply}
          sx={{
            background: "linear-gradient(90deg,#ea580c,#f97316)",
            borderRadius: 2, fontWeight: 700,
            "&:hover": { background: "linear-gradient(90deg,#c2410c,#ea580c)" },
          }}>
          Apply
        </Button>
      </Stack>
    </Menu>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Employees() {
  const [employees,    setEmployees]    = useState([]);
  const [totalEl,      setTotalEl]      = useState(0);
  const [hasMore,      setHasMore]      = useState(true);
  const [loading,      setLoading]      = useState(false);
  const [initLoad,     setInitLoad]     = useState(true);

  const pageRef        = useRef(0);
  const [pageTrigger,  setPageTrigger]  = useState(0);
  const [refreshKey,   setRefreshKey]   = useState(0);
  const isFetchingRef  = useRef(false);
  const abortRef       = useRef(null);
  const sentinelRef    = useRef(null);
  const debounceRef    = useRef(null);

  const [searchInput,  setSearchInput]  = useState("");
  const [search,       setSearch]       = useState("");
  const [sortDir,      setSortDir]      = useState("");
  const [filters,      setFilters]      = useState(EMPTY_FILTER);
  const [filterAnchor, setFilterAnchor] = useState(null);

  // ── Status filter: "" = All, "ACTIVE", "INACTIVE"
  const [statusFilter, setStatusFilter] = useState("");

  const [departments,  setDepartments]  = useState([]);
  const [roles,        setRoles]        = useState([]);

  const [showAddPage,  setShowAddPage]  = useState(false);
  const [editData,     setEditData]     = useState(null);

  const [viewEmp,      setViewEmp]      = useState(null);
  const [docEmp,       setDocEmp]       = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [delLoading,   setDelLoading]   = useState(false);

  // ── Load dept & roles once ─────────────────────────────────────────────────
  useEffect(() => {
    getDepartments().then(setDepartments).catch(() => {});
    getRoles().then(setRoles).catch(() => {});
  }, []);

  // ── Reset list when any filter / search / sort / statusFilter / refresh changes
  useEffect(() => {
    abortRef.current?.abort();
    isFetchingRef.current = false;
    setEmployees([]); setHasMore(true); setInitLoad(true);
    pageRef.current = 0; setPageTrigger(0);
  }, [search, filters, sortDir, statusFilter, refreshKey]);

  // ── Fetch page ─────────────────────────────────────────────────────────────
  useEffect(() => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    const go = async () => {
      isFetchingRef.current = true;
      setLoading(true);
      try {
        const res = await getEmployees(
          pageTrigger, PAGE_SIZE,
          {
            search,
            ...filters,
            sortBy:  "employeeId",
            sortDir: sortDir || "asc",
            status:  statusFilter || undefined,
          },
          ctrl.signal
        );
        if (ctrl.signal.aborted) return;
        const rows  = res.content ?? [];
        const total = res.totalElements ?? 0;
        setTotalEl(total);
        setEmployees((prev) => pageTrigger === 0 ? rows : [...prev, ...rows]);
        setHasMore(rows.length === PAGE_SIZE && (pageTrigger + 1) * PAGE_SIZE < total);
        setInitLoad(false);
      } catch (err) {
        if (ctrl.signal.aborted || err.name === "AbortError") return;
        showToast("error", "Failed to load employees");
        setInitLoad(false);
      } finally {
        if (!ctrl.signal.aborted) {
          setLoading(false);
          isFetchingRef.current = false;
        }
      }
    };
    go();
    return () => { ctrl.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageTrigger, search, filters, sortDir, statusFilter, refreshKey]);

  // ── Infinite scroll sentinel ───────────────────────────────────────────────
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loading && !isFetchingRef.current) {
        const next = pageRef.current + 1;
        pageRef.current = next;
        setPageTrigger(next);
      }
    }, { threshold: 0.1, rootMargin: "100px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, loading]);

  // ── Cleanup on unmount ─────────────────────────────────────────────────────
  useEffect(() => () => {
    abortRef.current?.abort();
    clearTimeout(debounceRef.current);
  }, []);

  // ── Refresh helper ─────────────────────────────────────────────────────────
  const refresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleSearchChange = (e) => {
    const v = e.target.value;
    setSearchInput(v);
    clearTimeout(debounceRef.current);
    abortRef.current?.abort();
    debounceRef.current = setTimeout(() => setSearch(v), 450);
  };

  const clearSearch = () => {
    clearTimeout(debounceRef.current);
    abortRef.current?.abort();
    setSearchInput(""); setSearch("");
  };

  const cycleSortDir = () => setSortDir((p) => p === "" ? "asc" : p === "asc" ? "desc" : "");

  // ── Soft delete → sets INACTIVE in DB ─────────────────────────────────────
  const handleDelete = async () => {
    try {
      setDelLoading(true);
      // Calls PATCH/PUT that sets status = INACTIVE in the DB
      await deactivateEmployee(deleteTarget.id);
      showToast("warning", `"${deleteTarget.name}" has been deactivated`);
      setDeleteTarget(null);
      refresh();
    } catch {
      showToast("error", "Deactivation failed");
    } finally {
      setDelLoading(false);
    }
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  // ── Open add/edit page ─────────────────────────────────────────────────────
  const openAddPage  = ()    => { setEditData(null); setShowAddPage(true); };
  const openEditPage = (emp) => { setEditData(emp);  setShowAddPage(true); };
  const closeAddPage = (refreshNeeded) => {
    setShowAddPage(false);
    setEditData(null);
    if (refreshNeeded) refresh();
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <ThemeProvider theme={orangeTheme}>
      <DashboardLayout>

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <Box sx={{
          background: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
          border: "1px solid #fed7aa",
          borderRadius: 3, p: 3, mb: 3,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{
              width: 48, height: 48, borderRadius: 2,
              background: "linear-gradient(135deg, #ea580c, #f97316)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 12px rgba(234,88,12,0.3)",
            }}>
              <PeopleRoundedIcon sx={{ color: "#fff", fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: "#431407" }}>
                Employees
              </Typography>
              <Typography variant="body2" sx={{ color: "#9a3412", mt: 0.2 }}>
                {initLoad ? "Loading…" : `${totalEl} employee${totalEl !== 1 ? "s" : ""} found`}
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={openAddPage}
            sx={{ borderRadius: 2, fontWeight: 700, px: 2.5 }}
          >
            Add Employee
          </Button>
        </Box>

        {/* ── Search + Filter Bar ──────────────────────────────────────────── */}
        <Stack direction="row" spacing={1.5} sx={{ mb: 2, alignItems: "center" }}>
          {/* Search */}
          <TextField
            placeholder="Search by name, role, department…"
            value={searchInput}
            onChange={handleSearchChange}
            size="small"
            sx={{ flex: 1, maxWidth: 380 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" sx={{ color: "#ea580c" }} />
                  </InputAdornment>
                ),
                endAdornment: searchInput
                  ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={clearSearch}>
                        <ClearRoundedIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                sx: { borderRadius: 2 },
              },
            }}
          />

          {/* ── Status dropdown filter ──────────────────────────────────── */}
          <FormControl size="small" sx={{ minWidth: 148 }}>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              displayEmpty
              sx={{
                borderRadius: 2,
                bgcolor: "#fff",
                border: "1px solid",
                borderColor: statusFilter ? "#ea580c" : "#fed7aa",
                color: statusFilter === "ACTIVE"
                  ? "#15803d"
                  : statusFilter === "INACTIVE"
                    ? "#dc2626"
                    : "#9a3412",
                fontWeight: 600,
                fontSize: "0.85rem",
                "& .MuiOutlinedInput-notchedOutline": { border: "none" },
                "& .MuiSelect-icon": {
                  color: statusFilter ? "#ea580c" : "#9a3412",
                },
              }}
            >
              <MenuItem value="">
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#9a3412", fontWeight: 600 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#9a3412" }} />
                  All Status
                </Box>
              </MenuItem>
              <MenuItem value="ACTIVE">
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#15803d", fontWeight: 600 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#16a34a" }} />
                  Active
                </Box>
              </MenuItem>
              <MenuItem value="INACTIVE">
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#dc2626", fontWeight: 600 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#dc2626" }} />
                  Inactive
                </Box>
              </MenuItem>
            </Select>
          </FormControl>

          {/* Dept/Role filter icon */}
          <Tooltip title="Filter by Department / Role" arrow>
            <IconButton
              onClick={(e) => setFilterAnchor(e.currentTarget)}
              sx={{
                border: "1px solid",
                borderColor: activeFilterCount ? "#ea580c" : "#fed7aa",
                borderRadius: 2,
                color: activeFilterCount ? "#ea580c" : "#9a3412",
                bgcolor: activeFilterCount ? "#FFF7ED" : "transparent",
                "&:hover": { bgcolor: "#fff7ed", borderColor: "#f97316" },
              }}
            >
              <Badge badgeContent={activeFilterCount} color="primary"
                sx={{ "& .MuiBadge-badge": { fontSize: "0.65rem", height: 16, minWidth: 16 } }}>
                <FilterListRoundedIcon />
              </Badge>
            </IconButton>
          </Tooltip>
        </Stack>

        {/* ── Active Filter Chips ──────────────────────────────────────────── */}
        {(activeFilterCount > 0 || statusFilter) && (
          <Stack direction="row" spacing={1} sx={{ mb: 1.5 }} flexWrap="wrap">
            {statusFilter && (
              <Chip
                label={`Status: ${statusFilter === "ACTIVE" ? "Active" : "Inactive"}`}
                size="small"
                onDelete={() => setStatusFilter("")}
                sx={{
                  bgcolor: statusFilter === "ACTIVE" ? "#f0fdf4" : "#fef2f2",
                  color:   statusFilter === "ACTIVE" ? "#15803d" : "#dc2626",
                  border: "1px solid",
                  borderColor: statusFilter === "ACTIVE" ? "#bbf7d0" : "#fecaca",
                  fontWeight: 600,
                }}
              />
            )}
            {filters.departmentId && (
              <Chip
                label={`Dept: ${departments.find((d) => String(d.id) === String(filters.departmentId))?.departmentName}`}
                size="small" onDelete={() => setFilters(EMPTY_FILTER)}
                sx={{ bgcolor: "#FFF7ED", color: "#9A3412", borderColor: "#FED7AA", border: "1px solid", fontWeight: 600 }}
              />
            )}
            {filters.roleId && (
              <Chip
                label={`Role: ${roles.find((r) => String(r.id) === String(filters.roleId))?.roleName}`}
                size="small" onDelete={() => setFilters((p) => ({ ...p, roleId: "" }))}
                sx={{ bgcolor: "#FFF7ED", color: "#9A3412", borderColor: "#FED7AA", border: "1px solid", fontWeight: 600 }}
              />
            )}
            {(activeFilterCount > 0 || statusFilter) && (
              <Chip label="Clear all" size="small"
                onClick={() => { setFilters(EMPTY_FILTER); setStatusFilter(""); }}
                sx={{ cursor: "pointer", color: "#9a3412", "&:hover": { bgcolor: "#FFF7ED" } }} />
            )}
          </Stack>
        )}

        {/* ── Table ───────────────────────────────────────────────────────── */}
        <Paper elevation={0} sx={{
          border: "1px solid #fed7aa",
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "0 4px 20px rgba(234,88,12,0.08)",
        }}>
          <TableContainer sx={{ maxHeight: "calc(100vh - 340px)", overflowY: "auto" }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  {[
                    { label: "Emp ID",   width: 110 },
                    { label: "Name",     sort: true },
                    { label: "Salary" },
                    { label: "Department" },
                    { label: "Role" },
                    { label: "Status" },
                    { label: "Actions",  width: 170, center: true },
                  ].map(({ label, width, sort, center }) => (
                    <TableCell key={label} sx={{
                      background: "linear-gradient(135deg, #ea580c, #c2410c) !important",
                      color: "#fff !important",
                      fontWeight: 700, fontSize: "0.75rem", letterSpacing: "0.05em",
                      textTransform: "uppercase", width,
                      textAlign: center ? "center" : undefined,
                      borderBottom: "none",
                    }}>
                      {sort
                        ? <Box sx={{ display: "flex", alignItems: "center" }}>
                            {label}<SortBtn dir={sortDir} onClick={cycleSortDir} />
                          </Box>
                        : label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {initLoad
                  ? Array.from({ length: 8 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 7 }).map((__, j) => (
                          <TableCell key={j}><Skeleton sx={{ bgcolor: "#fed7aa40" }} /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  : employees.length === 0
                    ? (
                      <TableRow>
                        <TableCell colSpan={7} sx={{ textAlign: "center", py: 8, color: "#9a3412" }}>
                          <PeopleRoundedIcon sx={{ fontSize: 48, color: "#fed7aa", mb: 1, display: "block", mx: "auto" }} />
                          <Typography variant="body1" sx={{ fontWeight: 600, color: "#9a3412" }}>
                            No employees found
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )
                    : employees.map((emp, idx) => {
                        const isInactive = emp.status === "INACTIVE";
                        return (
                          <TableRow key={`${emp.id}-${idx}`} sx={{
                            bgcolor: isInactive
                              ? "#fafafa"
                              : idx % 2 === 0 ? "#fff" : "#fff7ed",
                            opacity: isInactive ? 0.72 : 1,
                            "&:hover": {
                              bgcolor: isInactive ? "#f5f5f5" : "#ffedd5",
                              transition: "background 0.12s",
                            },
                          }}>
                            {/* Emp ID */}
                            <TableCell>
                              <Chip
                                label={formatEmpId(emp.employeeId ?? emp.id)}
                                size="small"
                                sx={{
                                  bgcolor: isInactive ? "#f3f4f6" : "#fff7ed",
                                  color:   isInactive ? "#6b7280" : "#c2410c",
                                  fontWeight: 700, fontSize: "0.72rem", height: 22,
                                  border: "1px solid",
                                  borderColor: isInactive ? "#e5e7eb" : "#fed7aa",
                                }}
                              />
                            </TableCell>

                            {/* Name */}
                            <TableCell sx={{
                              fontWeight: 700,
                              color: isInactive ? "#9ca3af" : "#431407",
                              textDecoration: isInactive ? "line-through" : "none",
                            }}>
                              {emp.name}
                            </TableCell>

                            {/* Salary */}
                            <TableCell sx={{ color: isInactive ? "#9ca3af" : "#7c2d12", fontWeight: 500 }}>
                              ₹{emp.salary?.toLocaleString?.() ?? emp.salary}
                            </TableCell>

                            {/* Department */}
                            <TableCell>
                              {emp.departmentName
                                ? <Chip label={emp.departmentName} size="small" variant="outlined"
                                    sx={{
                                      borderColor: isInactive ? "#e5e7eb" : "#fed7aa",
                                      color: isInactive ? "#9ca3af" : "#9A3412",
                                      fontWeight: 600, fontSize: "0.75rem",
                                      bgcolor: isInactive ? "#f9fafb" : "#fff7ed",
                                    }} />
                                : <Typography variant="caption" sx={{ color: "#d97706" }}>—</Typography>}
                            </TableCell>

                            {/* Role */}
                            <TableCell>
                              {emp.role && emp.role !== "N/A"
                                ? <Chip label={emp.role} size="small"
                                    sx={{
                                      bgcolor: isInactive ? "#f9fafb" : "#fff7ed",
                                      color:   isInactive ? "#9ca3af" : "#c2410c",
                                      fontWeight: 600, fontSize: "0.75rem",
                                      border: "1px solid",
                                      borderColor: isInactive ? "#e5e7eb" : "#fdba74",
                                    }} />
                                : <Typography variant="caption" sx={{ color: "#d97706" }}>N/A</Typography>}
                            </TableCell>

                            {/* Status */}
                            <TableCell>
                              {emp.status === "ACTIVE"
                                ? <Chip label="Active" size="small"
                                    sx={{ bgcolor: "#f0fdf4", color: "#15803D", fontWeight: 700, fontSize: "0.75rem" }} />
                                : emp.status === "INACTIVE"
                                  ? <Chip label="Inactive" size="small"
                                      sx={{ bgcolor: "#FEF2F2", color: "#DC2626", fontWeight: 700, fontSize: "0.75rem" }} />
                                  : <Typography variant="caption" sx={{ color: "#d97706" }}>—</Typography>}
                            </TableCell>

                            {/* Actions */}
                            <TableCell sx={{ textAlign: "center" }}>
                              <Stack direction="row" spacing={0.25} justifyContent="center">

                                {/* Edit — disabled for INACTIVE */}
                                <Tooltip
                                  title={isInactive ? "Cannot edit an inactive employee" : "Edit"}
                                  arrow
                                >
                                  <span> {/* span wrapper needed for disabled tooltip */}
                                    <IconButton
                                      size="small"
                                      onClick={() => !isInactive && openEditPage(emp)}
                                      disabled={isInactive}
                                      sx={{
                                        color: isInactive ? "#d1d5db" : "#ea580c",
                                        "&:hover": { bgcolor: isInactive ? "transparent" : "#FFF7ED" },
                                        cursor: isInactive ? "not-allowed" : "pointer",
                                      }}
                                    >
                                      <EditRoundedIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                  </span>
                                </Tooltip>

                                {/* Delete / Deactivate — hidden for already INACTIVE */}
                                {!isInactive && (
                                  <Tooltip title="Deactivate employee" arrow>
                                    <IconButton size="small" onClick={() => setDeleteTarget(emp)}
                                      sx={{ color: "#DC2626", "&:hover": { bgcolor: "#FEF2F2" } }}>
                                      <BlockRoundedIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                  </Tooltip>
                                )}

                                {/* View details */}
                                <Tooltip title="View details" arrow>
                                  <IconButton size="small" onClick={() => setViewEmp(emp)}
                                    sx={{ color: "#0369A1", "&:hover": { bgcolor: "#F0F9FF" } }}>
                                    <VisibilityRoundedIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>

                                {/* Upload doc — disabled for INACTIVE */}
                                <Tooltip title={isInactive ? "Cannot upload for inactive employee" : "Upload document"} arrow>
                                  <span>
                                    <IconButton
                                      size="small"
                                      disabled={isInactive}
                                      onClick={() => !isInactive && setDocEmp(emp)}
                                      sx={{
                                        width: 34, height: 34,
                                        borderRadius: "10px",
                                        bgcolor: isInactive ? "#f9fafb" : "#faf5ff",
                                        color:   isInactive ? "#d1d5db" : "#7e22ce",
                                        border: "1px solid",
                                        borderColor: isInactive ? "#e5e7eb" : "#e9d5ff",
                                        transition: "all 0.2s ease",
                                        "&:hover": {
                                          bgcolor: isInactive ? "#f9fafb" : "#f3e8ff",
                                          transform: isInactive ? "none" : "translateY(-2px)",
                                          boxShadow: isInactive ? "none" : "0 4px 10px rgba(124,58,237,0.2)",
                                        },
                                        "&:active": { transform: isInactive ? "none" : "scale(0.95)" },
                                      }}
                                    >
                                      <FileUploadRoundedIcon sx={{ fontSize: 18 }} />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })
                }

                {/* Infinite scroll sentinel */}
                {!initLoad && (
                  <TableRow>
                    <TableCell colSpan={7} sx={{ p: 0, border: 0 }}>
                      <Box ref={sentinelRef} sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                        {loading && <CircularProgress size={22} sx={{ color: "#ea580c" }} />}
                        {!hasMore && employees.length > 0 && (
                          <Typography variant="caption" sx={{ color: "#9a3412" }}>
                            — All {employees.length} employees loaded —
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* ── Filter menu ─────────────────────────────────────────────────── */}
        <FilterMenu
          anchorEl={filterAnchor}
          onClose={() => setFilterAnchor(null)}
          departments={departments}
          roles={roles}
          filters={filters}
          onApply={(f) => setFilters(f)}
        />

        {/* ── Add/Edit full-page overlay ───────────────────────────────────── */}
        {showAddPage && (
          <AddEmployeePage editData={editData} onClose={closeAddPage} />
        )}

        {docEmp && <DocUploadForm employee={docEmp} onClose={() => setDocEmp(null)} />}

        <EmployeeDetails employee={viewEmp} onClose={() => setViewEmp(null)} />

        {/* ── Deactivate confirm dialog ────────────────────────────────────── */}
        <ConfirmDialog
          open={!!deleteTarget}
          title="Deactivate Employee"
          message={`Are you sure you want to deactivate "${deleteTarget?.name}"? Their status will be set to Inactive and they will no longer be editable.`}
          confirmLabel="Deactivate"
          loading={delLoading}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </DashboardLayout>
    </ThemeProvider>
  );
}