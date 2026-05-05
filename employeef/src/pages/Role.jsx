import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Box,
  Button,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Slide,
  Divider,
  MenuItem,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import WorkRoundedIcon from "@mui/icons-material/WorkRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import UpdateRoundedIcon from "@mui/icons-material/UpdateRounded";
import ApartmentRoundedIcon from "@mui/icons-material/ApartmentRounded";
import PeopleRoundedIcon from "@mui/icons-material/PeopleRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import { toast } from "react-toastify";
import DashboardLayout from "../layout/DashboardLayout";
import ConfirmDialog from "../component/ConfirmDialog";
import axiosInstance from "../api/axiosInstance";
import {
  getRoles,
  addRole,
  updateRole,
  deleteRolePermanent,
} from "../api/services/roleService";
import { getDepartments } from "../api/services/deptService";

// ─── Toast helpers ────────────────────────────────────────────────────────────
const toastStyles = {
  success: {
    border: "1px solid #bbf7d0",
    borderLeft: "4px solid #16a34a",
    background: "#f0fdf4",
    color: "#166534",
    icon: (
      <CheckCircleOutlineRoundedIcon sx={{ color: "#16a34a", fontSize: 20 }} />
    ),
  },
  error: {
    border: "1px solid #fecaca",
    borderLeft: "4px solid #dc2626",
    background: "#fef2f2",
    color: "#991b1b",
    icon: <ErrorOutlineRoundedIcon sx={{ color: "#dc2626", fontSize: 20 }} />,
  },
  warning: {
    border: "1px solid #fde68a",
    borderLeft: "4px solid #d97706",
    background: "#fffbeb",
    color: "#92400e",
    icon: <WarningAmberOutlinedIcon sx={{ color: "#d97706", fontSize: 20 }} />,
  },
  info: {
    border: "1px solid #bae6fd",
    borderLeft: "4px solid #0284c7",
    background: "#f0f9ff",
    color: "#075985",
    icon: <InfoOutlinedIcon sx={{ color: "#0284c7", fontSize: 20 }} />,
  },
};

const showToast = (type, message) => {
  const s = toastStyles[type];
  toast(
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      {s.icon}
      <Typography sx={{ fontSize: "0.85rem", fontWeight: 600, color: s.color }}>
        {message}
      </Typography>
    </Box>,
    {
      style: {
        background: s.background,
        border: s.border,
        borderLeft: s.borderLeft,
        borderRadius: "10px",
        padding: "10px 14px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        minWidth: 260,
      },
      progressStyle: { background: s.color },
      icon: false,
    },
  );
};

// ─── Orange MUI Theme ─────────────────────────────────────────────────────────
const orangeTheme = createTheme({
  palette: {
    primary: {
      main: "#ea580c",
      light: "#f97316",
      dark: "#c2410c",
      contrastText: "#fff",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        containedPrimary: {
          background: "linear-gradient(90deg,#ea580c,#f97316)",
          boxShadow: "0 4px 14px rgba(234,88,12,0.4)",
          borderRadius: 8,
          fontWeight: 700,
          "&:hover": { background: "linear-gradient(90deg,#c2410c,#ea580c)" },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 8,
            backgroundColor: "#fff",
            "& fieldset": { borderColor: "#fed7aa" },
            "&:hover fieldset": { borderColor: "#f97316" },
            "&.Mui-focused fieldset": {
              borderColor: "#ea580c",
              borderWidth: 2,
            },
          },
          "& label.Mui-focused": { color: "#ea580c" },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          overflow: "hidden",
          background: "rgba(255,255,255,0.97)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 8px 32px rgba(234,88,12,0.18)",
        },
      },
    },
  },
});

const ROLE_NAME_REGEX = /^[a-zA-Z\s]+$/;
const PAGE_SIZE = 15;

const fmt = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export default function Roles() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [depts, setDepts] = useState([]);

  // infinite scroll
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef(null);

  // ── Selected row card ──
  const [selected, setSelected] = useState(null);
  const [empCount, setEmpCount] = useState(null);

  // ── Add ──
  const [addOpen, setAddOpen] = useState(false);
  const [addRoleName, setAddRoleName] = useState("");
  const [addDeptId, setAddDeptId] = useState("");
  const [addSaving, setAddSaving] = useState(false);

  // ── Edit ──
  const [editRow, setEditRow] = useState(null);
  const [originalEdit, setOriginalEdit] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editConfirmOpen, setEditConfirmOpen] = useState(false);
  const [pendingEdit, setPendingEdit] = useState(null);

  // ── Delete ──
  const [delId, setDelId] = useState(null);
  const [delLoading, setDelLoading] = useState(false);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchRoles();
    fetchDepts();
  }, []);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      setRows(await getRoles());
      setVisibleCount(PAGE_SIZE);
    } catch {
      showToast("error", "Failed to load roles");
    } finally {
      setLoading(false);
    }
  };

  const fetchDepts = async () => {
    try {
      setDepts(await getDepartments());
    } catch {
      /* silent */
    }
  };

  // ── Infinite scroll ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!sentinelRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting)
          setVisibleCount((p) => Math.min(p + PAGE_SIZE, rows.length));
      },
      { threshold: 0.1 },
    );
    obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, [rows.length]);

  const visibleRows = rows.slice(0, visibleCount);

  // ── Row select — fetch employee count ──────────────────────────────────────
  const handleSelectRow = useCallback(
    async (role) => {
      if (selected?.id === role.id) {
        setSelected(null);
        setEmpCount(null);
        return;
      }
      setSelected(role);
      setEmpCount(null);
      try {
        const res = await axiosInstance.get(
          `/api/roles/${role.id}/employee-count`,
        );
        setEmpCount(res?.data?.data ?? 0);
      } catch {
        setEmpCount(0);
      }
    },
    [selected],
  );

  // ── Validation ─────────────────────────────────────────────────────────────
  const validateRole = (name, deptId) => {
    if (!name.trim()) {
      showToast("error", "Role name is required");
      return false;
    }
    if (name.trim().length < 2) {
      showToast("error", "Role name must be at least 2 characters");
      return false;
    }
    if (!ROLE_NAME_REGEX.test(name.trim())) {
      showToast("error", "Letters and spaces only — no numbers or symbols");
      return false;
    }
    if (!deptId) {
      showToast("error", "Please select a department");
      return false;
    }
    return true;
  };
  const isEditChanged = () => {
    if (!editRow || !originalEdit) return false;

    return (
      editRow.roleName.trim() !== originalEdit.roleName ||
      String(editRow.departmentId) !== String(originalEdit.departmentId)
    );
  };

  // ── Add ────────────────────────────────────────────────────────────────────
  const handleAdd = async () => {
    if (!validateRole(addRoleName, addDeptId)) return;
    const isDup = rows.some(
      (r) =>
        r.roleName?.toLowerCase() === addRoleName.trim().toLowerCase() &&
        r.departmentId === addDeptId,
    );
    if (isDup) {
      showToast(
        "warning",
        `Role "${addRoleName.trim()}" already exists in this department`,
      );
      return;
    }
    try {
      setAddSaving(true);
      await addRole({ roleName: addRoleName.trim(), departmentId: addDeptId });
      showToast("success", `Role "${addRoleName.trim()}" added successfully`);
      resetAdd();
      fetchRoles();
    } catch (e) {
      showToast("error", e?.response?.data?.message || "Failed to add role");
    } finally {
      setAddSaving(false);
    }
  };

  const resetAdd = () => {
    setAddOpen(false);
    setAddRoleName("");
    setAddDeptId("");
  };

  // ── Edit step 1 — fetch count then show confirm ────────────────────────────
  const handleEditClick = async () => {
    if (!validateRole(editRow.roleName, editRow.departmentId)) return;
    if (!isEditChanged()) {
      showToast("info", "No changes detected");
      return;
    }

    try {
      const res = await axiosInstance.get(
        `/api/roles/${editRow.id}/employee-count`,
      );
      const count = res?.data?.data ?? 0;
      setPendingEdit({
        id: editRow.id,
        roleName: editRow.roleName.trim(),
        departmentId: editRow.departmentId,
        count,
      });
      setEditConfirmOpen(true);
    } catch {
      setPendingEdit({
        id: editRow.id,
        roleName: editRow.roleName.trim(),
        departmentId: editRow.departmentId,
        count: 0,
      });
      setEditConfirmOpen(true);
    }
  };

  // ── Edit step 2 — confirmed ────────────────────────────────────────────────
  const handleUpdateConfirmed = async () => {
    try {
      setEditSaving(true);
      await updateRole(pendingEdit.id, {
        roleName: pendingEdit.roleName,
        departmentId: pendingEdit.departmentId,
      });
      showToast(
        "success",
        `Role updated to "${pendingEdit.roleName}" — employee records synced`,
      );
      setEditRow(null);
      setEditConfirmOpen(false);
      setPendingEdit(null);
      setSelected(null);
      fetchRoles();
    } catch (e) {
      showToast("error", e?.response?.data?.message || "Update failed");
    } finally {
      setEditSaving(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    try {
      setDelLoading(true);
      await deleteRolePermanent(delId);
      showToast("success", "Role deleted successfully");
      setDelId(null);
      if (selected?.id === delId) setSelected(null);
      fetchRoles();
    } catch (e) {
      showToast("error", e?.response?.data?.message || "Delete failed");
      setDelId(null);
    } finally {
      setDelLoading(false);
    }
  };

  // ── Input helpers ──────────────────────────────────────────────────────────
  const onAddRoleNameChange = (e) => {
    const v = e.target.value;
    if (v && !ROLE_NAME_REGEX.test(v)) return;
    setAddRoleName(v);
  };
  const onEditRoleNameChange = (e) => {
    const v = e.target.value;
    if (v && !ROLE_NAME_REGEX.test(v)) return;
    setEditRow((p) => ({ ...p, roleName: v }));
  };

  const getDeptName = (id) =>
    depts.find((d) => d.id === id)?.departmentName || "";

  const DialogHeader = ({ title, onClose }) => (
    <DialogTitle
      sx={{
        background: "linear-gradient(90deg,#ea580c,#f97316)",
        color: "#fff",
        fontWeight: 700,
        fontSize: "1rem",
        py: 1.8,
        px: 3,
         display: "flex",
      alignItems: "center",
      justifyContent: "space-between"
      }}
    >
      {title}
      {onClose && (
      <IconButton
        size="small"
        onClick={onClose}
        sx={{
          color: "rgba(255,255,255,0.8)",
          "&:hover": {
            color: "#fff",
            bgcolor: "rgba(255,255,255,0.15)"
          }
        }}
      >
        <CloseRoundedIcon fontSize="small" />
      </IconButton>
    )}
    </DialogTitle>
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <ThemeProvider theme={orangeTheme}>
      <DashboardLayout>
        <Box
          sx={{
            minHeight: "100vh",
            bgcolor: "#FFF7ED",
            mx: -3,
            mt: -3,
            px: 3,
            pt: 3,
            pb: 4,
          }}
        >
          {/* ── Header ── */}
          <Paper
            elevation={0}
            sx={{
              mb: 3,
              borderRadius: 3,
              background:
                "linear-gradient(135deg,#c2410c 0%,#ea580c 45%,#f97316 100%)",
              p: "18px 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxShadow: "0 4px 20px rgba(194,65,12,0.45)",
              position: "relative",
              overflow: "hidden",
              "&::before": {
                content: '""',
                position: "absolute",
                top: -30,
                right: -30,
                width: 110,
                height: 110,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.08)",
              },
              "&::after": {
                content: '""',
                position: "absolute",
                bottom: -20,
                right: 90,
                width: 70,
                height: 70,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.05)",
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                zIndex: 1,
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  bgcolor: "rgba(255,255,255,0.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <WorkRoundedIcon sx={{ color: "#fff", fontSize: 24 }} />
              </Box>
              <Box>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 800, color: "#fff", lineHeight: 1.2 }}
                >
                  Roles
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: "rgba(255,255,255,0.82)",
                    mt: 0.2,
                    fontSize: "0.8rem",
                  }}
                >
                  {rows.length} role{rows.length !== 1 ? "s" : ""} total
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              onClick={() => setAddOpen(true)}
              sx={{
                zIndex: 1,
                bgcolor: "#fff",
                color: "#ea580c",
                fontWeight: 700,
                borderRadius: 2,
                px: 2.5,
                boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
                background: "#fff !important",
                fontSize: "0.82rem",
                "&:hover": { bgcolor: "#fff7ed !important" },
              }}
            >
              Add Role
            </Button>
          </Paper>

          {/* ── Table + Side Card ── */}
          <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
            {/* ── Table ── */}
            <Paper
              elevation={0}
              sx={{
                flexShrink: 0,
                borderRadius: 3,
                overflow: "hidden",
                border: "1px solid #fed7aa",
                boxShadow: "0 2px 12px rgba(234,88,12,0.08)",
              }}
            >
              <TableContainer
                sx={{
                  maxHeight: 520,
                  overflowY: "auto",
                  overflowX: "hidden",
                  display: "block",
                }}
              >
                <Table
                  sx={{
                    tableLayout: "auto",
                    width: "auto",
                    borderCollapse: "collapse",
                  }}
                >
                  <colgroup>
                    <col style={{ width: "120px" }} />
                    <col />
                    <col />
                  </colgroup>
                  <TableHead>
                    <TableRow>
                      <TableCell
                        sx={{
                          background: "linear-gradient(90deg,#c2410c,#d95b14)",
                          color: "#fff",
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          letterSpacing: "0.07em",
                          textTransform: "uppercase",
                          py: "13px",
                          px: 2,
                          position: "sticky",
                          top: 0,
                          zIndex: 2,
                        }}
                      >
                        Role ID
                      </TableCell>
                      <TableCell
                        sx={{
                          background: "linear-gradient(90deg,#ea580c,#f97316)",
                          color: "#fff",
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          letterSpacing: "0.07em",
                          textTransform: "uppercase",
                          py: "13px",
                          px: 2,
                          position: "sticky",
                          top: 0,
                          zIndex: 2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Department
                      </TableCell>
                      <TableCell
                        sx={{
                          background: "linear-gradient(90deg,#f97316,#fb923c)",
                          color: "#fff",
                          fontWeight: 700,
                          fontSize: "0.75rem",
                          letterSpacing: "0.07em",
                          textTransform: "uppercase",
                          py: "13px",
                          px: 2,
                          position: "sticky",
                          top: 0,
                          zIndex: 2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Role Name
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {loading ? (
                      Array.from({ length: 6 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell sx={{ px: 2 }}>
                            <Skeleton width={70} />
                          </TableCell>
                          <TableCell sx={{ px: 2 }}>
                            <Skeleton width={120} />
                          </TableCell>
                          <TableCell sx={{ px: 2 }}>
                            <Skeleton width={100} />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : visibleRows.length > 0 ? (
                      visibleRows.map((role, idx) => {
                        const isActive = selected?.id === role.id;
                        return (
                          <TableRow
                            key={role.id}
                            onClick={() => handleSelectRow(role)}
                            sx={{
                              bgcolor: isActive
                                ? "#FFEDD5"
                                : idx % 2 === 0
                                  ? "#fff"
                                  : "#FFF7ED",
                              cursor: "pointer",
                              borderLeft: isActive
                                ? "3px solid #ea580c"
                                : "3px solid transparent",
                              transition: "all 0.15s",
                              "&:hover": { bgcolor: "#FFEDD5" },
                            }}
                          >
                            <TableCell sx={{ px: 2, py: "10px" }}>
                              <Chip
                                label={`R_${role.id.slice(-4).toUpperCase()}`}
                                size="small"
                                sx={{
                                  bgcolor: "#FFF7ED",
                                  color: "#ea580c",
                                  fontWeight: 700,
                                  fontSize: "0.72rem",
                                  height: 22,
                                  border: "1px solid #fdba74",
                                  "& .MuiChip-label": { px: "8px" },
                                }}
                              />
                            </TableCell>
                            <TableCell
                              sx={{
                                px: 2,
                                py: "10px",
                                fontSize: "0.85rem",
                                color: "#57534e",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {role.departmentName}
                            </TableCell>
                            <TableCell
                              sx={{
                                px: 2,
                                py: "10px",
                                fontWeight: isActive ? 700 : 600,
                                color: isActive ? "#c2410c" : "#1C1917",
                                fontSize: "0.88rem",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {role.roleName}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={3}
                          sx={{ textAlign: "center", py: 7 }}
                        >
                          <WorkRoundedIcon
                            sx={{
                              fontSize: 40,
                              color: "#fdba74",
                              mb: 1,
                              display: "block",
                              mx: "auto",
                            }}
                          />
                          <Typography
                            variant="body2"
                            sx={{ color: "#a8a29e", fontWeight: 500 }}
                          >
                            No roles found.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}

                    {/* Infinite scroll sentinel */}
                    {!loading && visibleCount < rows.length && (
                      <TableRow ref={sentinelRef}>
                        <TableCell
                          colSpan={3}
                          sx={{ py: 1.5, textAlign: "center" }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "center",
                              gap: 0.8,
                            }}
                          >
                            {[0, 1, 2].map((i) => (
                              <Box
                                key={i}
                                sx={{
                                  width: 6,
                                  height: 6,
                                  borderRadius: "50%",
                                  bgcolor: "#fdba74",
                                  animation: "bounce 1.2s infinite",
                                  animationDelay: `${i * 0.2}s`,
                                  "@keyframes bounce": {
                                    "0%,80%,100%": {
                                      transform: "scale(0.8)",
                                      opacity: 0.5,
                                    },
                                    "40%": {
                                      transform: "scale(1.2)",
                                      opacity: 1,
                                    },
                                  },
                                }}
                              />
                            ))}
                          </Box>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            {/* ── Side Detail Card ── */}
            <Slide direction="left" in={!!selected} mountOnEnter unmountOnExit>
              <Paper
                elevation={0}
                sx={{
                  width: 270,
                  flexShrink: 0,
                  borderRadius: 3,
                  border: "1.5px solid #fed7aa",
                  boxShadow: "0 8px 24px rgba(234,88,12,0.14)",
                  overflow: "hidden",
                }}
              >
                {/* Header */}
                <Box
                  sx={{
                    background: "linear-gradient(135deg,#c2410c,#ea580c)",
                    px: 2,
                    py: 1.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: "8px",
                        bgcolor: "rgba(255,255,255,0.18)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <WorkRoundedIcon sx={{ color: "#fff", fontSize: 17 }} />
                    </Box>
                    <Typography
                      sx={{
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: "0.88rem",
                      }}
                    >
                      Details
                    </Typography>
                  </Box>
                  <IconButton
                    size="small"
                    onClick={() => {
                      setSelected(null);
                      setEmpCount(null);
                    }}
                    sx={{
                      color: "rgba(255,255,255,0.8)",
                      "&:hover": {
                        color: "#fff",
                        bgcolor: "rgba(255,255,255,0.15)",
                      },
                    }}
                  >
                    <CloseRoundedIcon fontSize="small" />
                  </IconButton>
                </Box>

                {/* Body */}
                <Box sx={{ px: 2, py: 2, bgcolor: "#fffaf5" }}>
                  <Box sx={{ mb: 1.8 }}>
                    <Typography
                      sx={{
                        fontSize: 9,
                        fontWeight: 700,
                        color: "#f97316",
                        textTransform: "uppercase",
                        letterSpacing: "0.6px",
                        mb: 0.4,
                      }}
                    >
                      Role ID
                    </Typography>
                    <Chip
                      label={`R_${selected?.id?.slice(-4).toUpperCase()}`}
                      size="small"
                      sx={{
                        bgcolor: "#FFF7ED",
                        color: "#ea580c",
                        fontWeight: 700,
                        fontSize: "0.72rem",
                        border: "1px solid #fdba74",
                        height: 22,
                      }}
                    />
                  </Box>

                  <Box sx={{ mb: 1.8 }}>
                    <Typography
                      sx={{
                        fontSize: 9,
                        fontWeight: 700,
                        color: "#f97316",
                        textTransform: "uppercase",
                        letterSpacing: "0.6px",
                        mb: 0.4,
                      }}
                    >
                      Role Name
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.88rem",
                        fontWeight: 700,
                        color: "#1C1917",
                      }}
                    >
                      {selected?.roleName}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 1.8 }}>
                    <Typography
                      sx={{
                        fontSize: 9,
                        fontWeight: 700,
                        color: "#f97316",
                        textTransform: "uppercase",
                        letterSpacing: "0.6px",
                        mb: 0.4,
                      }}
                    >
                      Department
                    </Typography>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.8 }}
                    >
                      <ApartmentRoundedIcon
                        sx={{ fontSize: 14, color: "#f97316" }}
                      />
                      <Typography
                        sx={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          color: "#44403c",
                        }}
                      >
                        {selected?.departmentName}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ borderColor: "#fed7aa", mb: 1.8 }} />

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 1,
                      mb: 1.4,
                    }}
                  >
                    <AccessTimeRoundedIcon
                      sx={{ fontSize: 15, color: "#f97316", mt: 0.2 }}
                    />
                    <Box>
                      <Typography
                        sx={{
                          fontSize: 9,
                          fontWeight: 700,
                          color: "#f97316",
                          textTransform: "uppercase",
                          letterSpacing: "0.6px",
                        }}
                      >
                        Created At
                      </Typography>
                      <Typography
                        sx={{ fontSize: "0.78rem", color: "#44403c" }}
                      >
                        {fmt(selected?.createdAt)}
                      </Typography>
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 1,
                      mb: 1.8,
                    }}
                  >
                    <UpdateRoundedIcon
                      sx={{ fontSize: 15, color: "#f97316", mt: 0.2 }}
                    />
                    <Box>
                      <Typography
                        sx={{
                          fontSize: 9,
                          fontWeight: 700,
                          color: "#f97316",
                          textTransform: "uppercase",
                          letterSpacing: "0.6px",
                        }}
                      >
                        Updated At
                      </Typography>
                      <Typography
                        sx={{ fontSize: "0.78rem", color: "#44403c" }}
                      >
                        {fmt(selected?.updatedAt)}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Employee count */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 1.8,
                      p: 1.2,
                      bgcolor: "#FFF7ED",
                      borderRadius: 2,
                      border: "1px solid #fed7aa",
                    }}
                  >
                    <PeopleRoundedIcon
                      sx={{ fontSize: 15, color: "#f97316" }}
                    />
                    <Typography
                      sx={{
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        color: "#9a3412",
                      }}
                    >
                      {empCount === null
                        ? "Loading…"
                        : `${empCount} employee${empCount !== 1 ? "s" : ""} assigned`}
                    </Typography>
                  </Box>

                  <Divider sx={{ borderColor: "#fed7aa", mb: 1.8 }} />

                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button
                      variant="contained"
                      size="small"
                      fullWidth
                      startIcon={<EditRoundedIcon />}
                      onClick={() => {
                        setEditRow({ ...selected });
                        setOriginalEdit({ ...selected });
                      }}
                      sx={{
                        borderRadius: 2,
                        fontWeight: 700,
                        fontSize: "0.78rem",
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      fullWidth
                      startIcon={<DeleteRoundedIcon />}
                      onClick={() => setDelId(selected.id)}
                      sx={{
                        borderRadius: 2,
                        fontWeight: 700,
                        fontSize: "0.78rem",
                        borderColor: "#dc2626",
                        color: "#dc2626",
                        "&:hover": {
                          bgcolor: "#FEF2F2",
                          borderColor: "#b91c1c",
                        },
                      }}
                    >
                      Delete
                    </Button>
                  </Box>
                </Box>
              </Paper>
            </Slide>
          </Box>
        </Box>

        {/* ══════ ADD DIALOG ══════ */}
        <Dialog
          open={addOpen}
          onClose={resetAdd}
          maxWidth="xs"
          fullWidth
          slotProps={{
            backdrop: {
              sx: { backdropFilter: "blur(6px)", bgcolor: "rgba(0,0,0,0.35)" },
            },
          }}
        >
          <DialogHeader title="Add Role" />
          <DialogContent
            sx={{ pt: "20px !important", px: 3, bgcolor: "#fffaf5" }}
          >
            {/* ── STEP 1: Department (always shown first) ── */}
            <Typography
              variant="caption"
              sx={{
                color: "#9a3412",
                fontWeight: 600,
                mb: 1,
                display: "block",
              }}
            >
              DEPARTMENT <span style={{ color: "#dc2626" }}>*</span>
            </Typography>
            <TextField
              select
              fullWidth
              autoFocus
              value={addDeptId}
              onChange={(e) => {
                setAddDeptId(e.target.value);
                setAddRoleName("");
              }}
              sx={{ mb: 2 }}
            >
              <MenuItem value="" disabled>
                <Typography sx={{ color: "#9ca3af", fontSize: "0.9rem" }}>
                  Select a department first
                </Typography>
              </MenuItem>
              {depts.map((d) => (
                <MenuItem key={d.id} value={d.id}>
                  {d.departmentName}
                </MenuItem>
              ))}
            </TextField>

            {/* ── STEP 2: Role name (only shown after department selected) ── */}
            {addDeptId && (
              <>
                <Typography
                  variant="caption"
                  sx={{
                    color: "#9a3412",
                    fontWeight: 600,
                    mb: 1,
                    display: "block",
                  }}
                >
                  ROLE NAME <span style={{ color: "#dc2626" }}>*</span>
                </Typography>
                <TextField
                  fullWidth
                  placeholder="e.g. Software Engineer"
                  value={addRoleName}
                  onChange={onAddRoleNameChange}
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  helperText="Letters and spaces only"
                  FormHelperTextProps={{
                    sx: { color: "#fb923c", fontSize: "0.72rem", mt: 0.5 },
                  }}
                />
              </>
            )}

            {/* Hint when no department selected yet */}
            {!addDeptId && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  p: 1.5,
                  bgcolor: "#fff7ed",
                  borderRadius: 2,
                  border: "1px dashed #fdba74",
                }}
              >
                <ApartmentRoundedIcon sx={{ fontSize: 16, color: "#fb923c" }} />
                <Typography sx={{ fontSize: "0.8rem", color: "#9a3412" }}>
                  Select a department to continue
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, gap: 1, bgcolor: "#fffaf5" }}>
            <Button
              onClick={resetAdd}
              sx={{ color: "#6b7280", borderRadius: 2, fontWeight: 600 }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleAdd}
              disabled={addSaving || !addDeptId || !addRoleName.trim()}
              sx={{ px: 3, borderRadius: 2, fontWeight: 700 }}
            >
              {addSaving ? "Saving…" : "Save"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ══════ EDIT DIALOG ══════ */}
        <Dialog
          open={!!editRow}
          onClose={() => {
  setEditRow(null);
  setOriginalEdit(null);
}}
          maxWidth="xs"
          fullWidth
          slotProps={{
            backdrop: {
              sx: { backdropFilter: "blur(6px)", bgcolor: "rgba(0,0,0,0.35)" },
            },
          }}
        >
          <DialogHeader title="Edit Role"
          onClose={() => {
    setEditRow(null);
    setOriginalEdit(null);
  }} />
          <DialogContent
            sx={{ pt: "20px !important", px: 3, bgcolor: "#fffaf5" }}
          >
            <Typography
              variant="caption"
              sx={{
                color: "#9a3412",
                fontWeight: 600,
                mb: 1,
                display: "block",
              }}
            >
              DEPARTMENT <span style={{ color: "#dc2626" }}>*</span>
            </Typography>
            <TextField
              select
              fullWidth
              value={editRow?.departmentId || ""}
              onChange={(e) =>
                setEditRow((p) => ({ ...p, departmentId: e.target.value }))
              }
              sx={{ mb: 2 }}
            >
              {depts.map((d) => (
                <MenuItem key={d.id} value={d.id}>
                  {d.departmentName}
                </MenuItem>
              ))}
            </TextField>
            <Typography
              variant="caption"
              sx={{
                color: "#9a3412",
                fontWeight: 600,
                mb: 1,
                display: "block",
              }}
            >
              ROLE NAME <span style={{ color: "#dc2626" }}>*</span>
            </Typography>
            <TextField
              autoFocus
              fullWidth
              value={editRow?.roleName || ""}
              onChange={onEditRoleNameChange}
              onKeyDown={(e) => e.key === "Enter" && handleEditClick()}
              helperText="Letters and spaces only"
              FormHelperTextProps={{
                sx: { color: "#fb923c", fontSize: "0.72rem", mt: 0.5 },
              }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, gap: 1, bgcolor: "#fffaf5" }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleEditClick}
              disabled={editSaving || !isEditChanged()}
              sx={{
                px: 3,
                borderRadius: 2,
                fontWeight: 700,
                opacity: !isEditChanged() ? 0.6 : 1,
                cursor: !isEditChanged() ? "not-allowed" : "pointer",
              }}
            >
              {editSaving ? "Checking…" : "Update"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ══════ EDIT CONFIRM DIALOG ══════ */}
        <Dialog
          open={editConfirmOpen}
          onClose={() => setEditConfirmOpen(false)}
          maxWidth="xs"
          fullWidth
          slotProps={{
            backdrop: {
              sx: { backdropFilter: "blur(6px)", bgcolor: "rgba(0,0,0,0.35)" },
            },
          }}
        >
          <DialogHeader title="Confirm Update" />
          <DialogContent
            sx={{ pt: "20px !important", px: 3, bgcolor: "#fffaf5" }}
          >
            {pendingEdit?.count > 0 ? (
              <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
                <WarningAmberRoundedIcon
                  sx={{
                    color: "#f97316",
                    fontSize: 26,
                    mt: 0.3,
                    flexShrink: 0,
                  }}
                />
                <Box>
                  <Typography
                    sx={{ fontWeight: 700, color: "#9a3412", mb: 0.5 }}
                  >
                    This will affect {pendingEdit.count} employee
                    {pendingEdit.count !== 1 ? "s" : ""}
                  </Typography>
                  <Typography sx={{ fontSize: "0.86rem", color: "#44403c" }}>
                    Renaming to <strong>"{pendingEdit?.roleName}"</strong> will
                    automatically update the role name for all{" "}
                    {pendingEdit.count} employee record
                    {pendingEdit.count !== 1 ? "s" : ""} assigned to this role.
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Typography sx={{ color: "#44403c", fontSize: "0.9rem" }}>
                Update role to <strong>"{pendingEdit?.roleName}"</strong>?{" "}
                {getDeptName(pendingEdit?.departmentId) && (
                  <>
                    Moving to department{" "}
                    <strong>"{getDeptName(pendingEdit?.departmentId)}"</strong>.
                  </>
                )}{" "}
                No employees are currently assigned.
              </Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, gap: 1, bgcolor: "#fffaf5" }}>
            <Button
              onClick={() => setEditConfirmOpen(false)}
              sx={{ color: "#6b7280", borderRadius: 2, fontWeight: 600 }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleUpdateConfirmed}
              disabled={editSaving}
              sx={{ px: 3, borderRadius: 2, fontWeight: 700 }}
            >
              {editSaving ? "Updating…" : "Yes, Update"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ── Delete Confirm ── */}
        <ConfirmDialog
          open={!!delId}
          title="Delete Role"
          message="Are you sure you want to permanently delete this role? This action cannot be undone."
          confirmLabel="Delete"
          loading={delLoading}
          onConfirm={handleDelete}
          onCancel={() => setDelId(null)}
        />
      </DashboardLayout>
    </ThemeProvider>
  );
}
