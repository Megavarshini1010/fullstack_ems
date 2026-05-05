import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Box, Button, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Skeleton,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Chip, Slide, Divider,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import AddRoundedIcon          from "@mui/icons-material/AddRounded";
import EditRoundedIcon         from "@mui/icons-material/EditRounded";
import DeleteRoundedIcon       from "@mui/icons-material/DeleteRounded";
import ApartmentRoundedIcon    from "@mui/icons-material/ApartmentRounded";
import CloseRoundedIcon        from "@mui/icons-material/CloseRounded";
import AccessTimeRoundedIcon   from "@mui/icons-material/AccessTimeRounded";
import UpdateRoundedIcon       from "@mui/icons-material/UpdateRounded";
import PeopleRoundedIcon       from "@mui/icons-material/PeopleRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import ErrorOutlineRoundedIcon       from "@mui/icons-material/ErrorOutlineRounded";
import InfoOutlinedIcon              from "@mui/icons-material/InfoOutlined";
import WarningAmberOutlinedIcon      from "@mui/icons-material/WarningAmberOutlined";
import { toast } from "react-toastify";
import DashboardLayout from "../layout/DashboardLayout";
import ConfirmDialog   from "../component/ConfirmDialog";
import axiosInstance   from "../api/axiosInstance";
import {
  getDepartments, addDepartment, updateDepartment, deleteDepartmentPermanent,
} from "../api/services/deptService";

// ─── Toast helpers (reference-style colored cards) ───────────────────────────
const toastStyles = {
  success: {
    border: "1px solid #bbf7d0",
    borderLeft: "4px solid #16a34a",
    background: "#f0fdf4",
    color: "#166534",
    icon: <CheckCircleOutlineRoundedIcon sx={{ color: "#16a34a", fontSize: 20 }} />,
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
      <Typography sx={{ fontSize: "0.85rem", fontWeight: 600, color: s.color }}>{message}</Typography>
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
    }
  );
};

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
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16, overflow: "hidden",
          background: "rgba(255,255,255,0.97)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 8px 32px rgba(234,88,12,0.18)",
        },
      },
    },
  },
});

const LETTERS_ONLY = /^[a-zA-Z\s]+$/;
const PAGE_SIZE    = 15; // rows per "page" for infinite scroll

const fmt = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
};

export default function Departments() {
  const [rows,    setRows]    = useState([]);
  const [loading, setLoading] = useState(true);

  // infinite scroll
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef(null);

  // ── Selected row card ──
  const [selected, setSelected] = useState(null);
  const [empCount, setEmpCount] = useState(null);

  // ── Add ──
  const [addOpen,   setAddOpen]   = useState(false);
  const [addName,   setAddName]   = useState("");
  const [addSaving, setAddSaving] = useState(false);

  // ── Edit ──
  const [editRow,         setEditRow]         = useState(null);
  const [editSaving,      setEditSaving]      = useState(false);
  const [editConfirmOpen, setEditConfirmOpen] = useState(false);
  const [pendingEdit,     setPendingEdit]     = useState(null);

  // ── Delete ──
  const [delId,      setDelId]      = useState(null);
  const [delLoading, setDelLoading] = useState(false);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  useEffect(() => { fetchDepts(); }, []);

  const fetchDepts = async () => {
    try {
      setLoading(true);
      setRows(await getDepartments());
      setVisibleCount(PAGE_SIZE);
    } catch {
      showToast("error", "Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  // ── Infinite scroll observer ───────────────────────────────────────────────
  useEffect(() => {
    if (!sentinelRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, rows.length));
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, [rows.length]);

  const visibleRows = rows.slice(0, visibleCount);

  // ── Row select ─────────────────────────────────────────────────────────────
  const handleSelectRow = useCallback(async (dept) => {
    if (selected?.id === dept.id) { setSelected(null); setEmpCount(null); return; }
    setSelected(dept);
    setEmpCount(null);
    try {
      const res = await axiosInstance.get(`/api/departments/${dept.id}/employee-count`);
      setEmpCount(res?.data?.data ?? 0);
    } catch {
      setEmpCount(0);
    }
  }, [selected]);

  // ── Validation ─────────────────────────────────────────────────────────────
  const validateName = (v) => {
    if (!v.trim())                    { showToast("error", "Department name is required"); return false; }
    if (!LETTERS_ONLY.test(v.trim())) { showToast("error", "Letters only — no numbers or symbols allowed"); return false; }
    return true;
  };

  // ── Add ────────────────────────────────────────────────────────────────────
  const handleAdd = async () => {
    if (!validateName(addName)) return;
    if (rows.some((d) => d.departmentName.toLowerCase() === addName.trim().toLowerCase())) {
      showToast("warning", `"${addName.trim()}" department already exists`);
      return;
    }
    try {
      setAddSaving(true);
      await addDepartment({ departmentName: addName.trim() });
      showToast("success", `Department "${addName.trim()}" added successfully`);
      setAddName(""); setAddOpen(false);
      fetchDepts();
    } catch (e) {
      showToast("error", e?.response?.data?.message || "Failed to add department");
    } finally { setAddSaving(false); }
  };

  // ── Edit step 1 ────────────────────────────────────────────────────────────
  const handleEditClick = async () => {
    if (!validateName(editRow.departmentName)) return;
    try {
      const res = await axiosInstance.get(`/api/departments/${editRow.id}/employee-count`);
      const count = res?.data?.data ?? 0;
      setPendingEdit({ id: editRow.id, name: editRow.departmentName.trim(), count });
      setEditConfirmOpen(true);
    } catch {
      setPendingEdit({ id: editRow.id, name: editRow.departmentName.trim(), count: 0 });
      setEditConfirmOpen(true);
    }
  };

  // ── Edit step 2 ────────────────────────────────────────────────────────────
  const handleUpdateConfirmed = async () => {
    try {
      setEditSaving(true);
      await updateDepartment(pendingEdit.id, { departmentName: pendingEdit.name });
      showToast("success", `Department updated to "${pendingEdit.name}" — employee records synced`);
      setEditRow(null); setEditConfirmOpen(false); setPendingEdit(null);
      setSelected(null);
      fetchDepts();
    } catch (e) {
      showToast("error", e?.response?.data?.message || "Update failed");
    } finally { setEditSaving(false); }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    try {
      setDelLoading(true);
      await deleteDepartmentPermanent(delId);
      showToast("success", "Department deleted successfully");
      setDelId(null);
      if (selected?.id === delId) setSelected(null);
      fetchDepts();
    } catch (e) {
      const msg = e?.response?.data?.message || "Delete failed";
      showToast("error", msg);
      setDelId(null);
    } finally { setDelLoading(false); }
  };

  // ── Input helpers ──────────────────────────────────────────────────────────
  const onAddNameChange  = (e) => { const v = e.target.value; if (v && !LETTERS_ONLY.test(v)) return; setAddName(v); };
  const onEditNameChange = (e) => { const v = e.target.value; if (v && !LETTERS_ONLY.test(v)) return; setEditRow((p) => ({ ...p, departmentName: v })); };

  const DialogHeader = ({ title }) => (
    <DialogTitle sx={{
      background: "linear-gradient(90deg,#ea580c,#f97316)",
      color: "#fff", fontWeight: 700, fontSize: "1rem", py: 1.8, px: 3,
    }}>
      {title}
    </DialogTitle>
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <ThemeProvider theme={orangeTheme}>
      <DashboardLayout>
        <Box sx={{ minHeight: "100vh", bgcolor: "#FFF7ED", mx: -3, mt: -3, px: 3, pt: 3, pb: 4 }}>

          {/* ── Header Card ── */}
          <Paper elevation={0} sx={{
            mb: 3, borderRadius: 3,
            background: "linear-gradient(135deg,#c2410c 0%,#ea580c 45%,#f97316 100%)",
            p: "18px 24px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            boxShadow: "0 4px 20px rgba(194,65,12,0.45)",
            position: "relative", overflow: "hidden",
            "&::before": { content:'""', position:"absolute", top:-30, right:-30, width:110, height:110, borderRadius:"50%", background:"rgba(255,255,255,0.08)" },
            "&::after":  { content:'""', position:"absolute", bottom:-20, right:90, width:70, height:70, borderRadius:"50%", background:"rgba(255,255,255,0.05)" },
          }}>
            <Box sx={{ display:"flex", alignItems:"center", gap:1.5, zIndex:1 }}>
              <Box sx={{ width:40, height:40, borderRadius:2, bgcolor:"rgba(255,255,255,0.18)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <ApartmentRoundedIcon sx={{ color:"#fff", fontSize:24 }} />
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight:800, color:"#fff", lineHeight:1.2 }}>Departments</Typography>
                <Typography variant="body2" sx={{ color:"rgba(255,255,255,0.82)", mt:0.2, fontSize:"0.8rem" }}>
                  {rows.length} department{rows.length !== 1 ? "s" : ""} total
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              onClick={() => setAddOpen(true)}
              sx={{
                zIndex:1,
                bgcolor:"#fff", color:"#ea580c", fontWeight:700, borderRadius:2, px:2.5,
                boxShadow:"0 2px 10px rgba(0,0,0,0.15)",
                background:"#fff !important",
                fontSize:"0.82rem",
                "&:hover": { bgcolor:"#fff7ed !important" },
              }}
            >
              Add Department
            </Button>
          </Paper>

          {/* ── Table + Side Card layout ── */}
          <Box sx={{ display:"flex", gap:2, alignItems:"flex-start" }}>

            {/* ── Table ── */}
            <Paper elevation={0} sx={{
              flexShrink:0, borderRadius:3, overflow:"hidden",
              border:"1px solid #fed7aa",
              boxShadow:"0 2px 12px rgba(234,88,12,0.08)",
            }}>
              {/* Table with fixed layout for column width control */}
              <TableContainer sx={{ maxHeight: 520, overflowY: "auto", overflowX: "hidden", display: "block" }}>
                <Table sx={{ tableLayout: "auto", width: "auto", borderCollapse: "collapse" }}>
                  <colgroup>
                    <col style={{ width: "130px" }} />
                    <col />
                  </colgroup>

                  <TableHead>
                    <TableRow>
                      {/* Dept ID col — slightly darker shade */}
                      <TableCell sx={{
                        background: "linear-gradient(90deg,#c2410c,#d95b14)",
                        color:"#fff", fontWeight:700, fontSize:"0.75rem",
                        letterSpacing:"0.07em", textTransform:"uppercase",
                        py:"13px", px:2,
                        position:"sticky", top:0, zIndex:2,
                      }}>
                        Dept ID
                      </TableCell>
                      {/* Dept Name col — lighter shade */}
                      <TableCell sx={{
                        background: "linear-gradient(90deg,#ea580c,#f97316)",
                        color:"#fff", fontWeight:700, fontSize:"0.75rem",
                        letterSpacing:"0.07em", textTransform:"uppercase",
                        py:"13px", px:2,
                        position:"sticky", top:0, zIndex:2,
                        whiteSpace: "nowrap",
                      }}>
                        Department Name
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {loading
                      ? Array.from({ length: 6 }).map((_, i) => (
                          <TableRow key={i}>
                            <TableCell sx={{ px:2 }}><Skeleton width={70} /></TableCell>
                            <TableCell sx={{ px:2 }}><Skeleton width={120} /></TableCell>
                          </TableRow>
                        ))
                      : visibleRows.length > 0
                        ? visibleRows.map((dept, idx) => {
                            const isActive = selected?.id === dept.id;
                            return (
                              <TableRow
                                key={dept.id}
                                onClick={() => handleSelectRow(dept)}
                                sx={{
                                  bgcolor: isActive ? "#FFEDD5" : idx % 2 === 0 ? "#fff" : "#FFF7ED",
                                  cursor: "pointer",
                                  borderLeft: isActive ? "3px solid #ea580c" : "3px solid transparent",
                                  transition: "all 0.15s",
                                  "&:hover": { bgcolor: "#FFEDD5" },
                                }}
                              >
                                <TableCell sx={{ px:2, py:"10px" }}>
                                  <Chip
                                    label={`D_${dept.id.slice(-4).toUpperCase()}`}
                                    size="small"
                                    sx={{
                                      bgcolor:"#FFF7ED", color:"#ea580c",
                                      fontWeight:700, fontSize:"0.72rem",
                                      height:22, border:"1px solid #fdba74",
                                      "& .MuiChip-label": { px:"8px" },
                                    }}
                                  />
                                </TableCell>
                                <TableCell sx={{
                                  px:2, py:"10px",
                                  fontWeight: isActive ? 700 : 600,
                                  color: isActive ? "#c2410c" : "#1C1917",
                                  fontSize:"0.88rem",
                                  whiteSpace: "nowrap",
                                }}>
                                  {dept.departmentName}
                                </TableCell>
                              </TableRow>
                            );
                          })
                        : (
                          <TableRow>
                            <TableCell colSpan={2} sx={{ textAlign:"center", py:7 }}>
                              <ApartmentRoundedIcon sx={{ fontSize:40, color:"#fdba74", mb:1, display:"block", mx:"auto" }} />
                              <Typography variant="body2" sx={{ color:"#a8a29e", fontWeight:500 }}>
                                No departments found.
                              </Typography>
                            </TableCell>
                          </TableRow>
                        )
                    }

                    {/* Infinite scroll sentinel */}
                    {!loading && visibleCount < rows.length && (
                      <TableRow ref={sentinelRef}>
                        <TableCell colSpan={2} sx={{ py:1.5, textAlign:"center" }}>
                          <Box sx={{ display:"flex", justifyContent:"center", gap:0.8 }}>
                            {[0,1,2].map((i) => (
                              <Box key={i} sx={{
                                width:6, height:6, borderRadius:"50%", bgcolor:"#fdba74",
                                animation:"bounce 1.2s infinite",
                                animationDelay:`${i * 0.2}s`,
                                "@keyframes bounce": {
                                  "0%,80%,100%": { transform:"scale(0.8)", opacity:0.5 },
                                  "40%": { transform:"scale(1.2)", opacity:1 },
                                },
                              }} />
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
              <Paper elevation={0} sx={{
                width:270, flexShrink:0,
                borderRadius:3,
                border:"1.5px solid #fed7aa",
                boxShadow:"0 8px 24px rgba(234,88,12,0.14)",
                overflow:"hidden",
              }}>
                {/* Card Header */}
                <Box sx={{
                  background:"linear-gradient(135deg,#c2410c,#ea580c)",
                  px:2, py:1.5,
                  display:"flex", alignItems:"center", justifyContent:"space-between",
                }}>
                  <Box sx={{ display:"flex", alignItems:"center", gap:1 }}>
                    <Box sx={{ width:30, height:30, borderRadius:"8px", bgcolor:"rgba(255,255,255,0.18)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <ApartmentRoundedIcon sx={{ color:"#fff", fontSize:17 }} />
                    </Box>
                    <Typography sx={{ color:"#fff", fontWeight:700, fontSize:"0.88rem" }}>Details</Typography>
                  </Box>
                  <IconButton size="small" onClick={() => setSelected(null)}
                    sx={{ color:"rgba(255,255,255,0.8)", "&:hover":{ color:"#fff", bgcolor:"rgba(255,255,255,0.15)" } }}>
                    <CloseRoundedIcon fontSize="small" />
                  </IconButton>
                </Box>

                {/* Card Body */}
                <Box sx={{ px:2, py:2, bgcolor:"#fffaf5" }}>

                  <Box sx={{ mb:1.8 }}>
                    <Typography sx={{ fontSize:9, fontWeight:700, color:"#f97316", textTransform:"uppercase", letterSpacing:"0.6px", mb:0.4 }}>
                      Department ID
                    </Typography>
                    <Chip
                      label={`D_${selected?.id?.slice(-4).toUpperCase()}`}
                      size="small"
                      sx={{ bgcolor:"#FFF7ED", color:"#ea580c", fontWeight:700, fontSize:"0.72rem", border:"1px solid #fdba74", height:22 }}
                    />
                  </Box>

                  <Box sx={{ mb:1.8 }}>
                    <Typography sx={{ fontSize:9, fontWeight:700, color:"#f97316", textTransform:"uppercase", letterSpacing:"0.6px", mb:0.4 }}>
                      Name
                    </Typography>
                    <Typography sx={{ fontSize:"0.88rem", fontWeight:700, color:"#1C1917" }}>
                      {selected?.departmentName}
                    </Typography>
                  </Box>

                  <Divider sx={{ borderColor:"#fed7aa", mb:1.8 }} />

                  <Box sx={{ display:"flex", alignItems:"flex-start", gap:1, mb:1.4 }}>
                    <AccessTimeRoundedIcon sx={{ fontSize:15, color:"#f97316", mt:0.2 }} />
                    <Box>
                      <Typography sx={{ fontSize:9, fontWeight:700, color:"#f97316", textTransform:"uppercase", letterSpacing:"0.6px" }}>Created At</Typography>
                      <Typography sx={{ fontSize:"0.78rem", color:"#44403c" }}>{fmt(selected?.createdAt)}</Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display:"flex", alignItems:"flex-start", gap:1, mb:1.8 }}>
                    <UpdateRoundedIcon sx={{ fontSize:15, color:"#f97316", mt:0.2 }} />
                    <Box>
                      <Typography sx={{ fontSize:9, fontWeight:700, color:"#f97316", textTransform:"uppercase", letterSpacing:"0.6px" }}>Updated At</Typography>
                      <Typography sx={{ fontSize:"0.78rem", color:"#44403c" }}>{fmt(selected?.updatedAt)}</Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display:"flex", alignItems:"center", gap:1, mb:1.8, p:1.2, bgcolor:"#FFF7ED", borderRadius:2, border:"1px solid #fed7aa" }}>
                    <PeopleRoundedIcon sx={{ fontSize:15, color:"#f97316" }} />
                    <Typography sx={{ fontSize:"0.8rem", fontWeight:600, color:"#9a3412" }}>
                      {empCount === null ? "Loading…" : `${empCount} employee${empCount !== 1 ? "s" : ""} assigned`}
                    </Typography>
                  </Box>

                  <Divider sx={{ borderColor:"#fed7aa", mb:1.8 }} />

                  <Box sx={{ display:"flex", gap:1 }}>
                    <Button
                      variant="contained" size="small" fullWidth
                      startIcon={<EditRoundedIcon />}
                      onClick={() => setEditRow({ ...selected })}
                      sx={{ borderRadius:2, fontWeight:700, fontSize:"0.78rem" }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outlined" size="small" fullWidth
                      startIcon={<DeleteRoundedIcon />}
                      onClick={() => setDelId(selected.id)}
                      sx={{
                        borderRadius:2, fontWeight:700, fontSize:"0.78rem",
                        borderColor:"#dc2626", color:"#dc2626",
                        "&:hover":{ bgcolor:"#FEF2F2", borderColor:"#b91c1c" },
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
        <Dialog open={addOpen} onClose={() => { setAddOpen(false); setAddName(""); }} maxWidth="xs" fullWidth
          slotProps={{ backdrop:{ sx:{ backdropFilter:"blur(6px)", bgcolor:"rgba(0,0,0,0.35)" } } }}>
          <DialogHeader title="Add Department" />
          <DialogContent sx={{ pt:"20px !important", px:3, bgcolor:"#fffaf5" }}>
            <Typography variant="caption" sx={{ color:"#9a3412", fontWeight:600, mb:1, display:"block" }}>DEPARTMENT NAME</Typography>
            <TextField autoFocus fullWidth placeholder="e.g. Engineering" value={addName} onChange={onAddNameChange} onKeyDown={(e) => e.key === "Enter" && handleAdd()} />
          </DialogContent>
          <DialogActions sx={{ px:3, pb:3, gap:1, bgcolor:"#fffaf5" }}>
            <Button onClick={() => { setAddOpen(false); setAddName(""); }} sx={{ color:"#6b7280", borderRadius:2, fontWeight:600 }}>Cancel</Button>
            <Button variant="contained" color="primary" onClick={handleAdd} disabled={addSaving} sx={{ px:3, borderRadius:2, fontWeight:700 }}>
              {addSaving ? "Saving…" : "Save"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ══════ EDIT DIALOG ══════ */}
        <Dialog open={!!editRow} onClose={() => setEditRow(null)} maxWidth="xs" fullWidth
          slotProps={{ backdrop:{ sx:{ backdropFilter:"blur(6px)", bgcolor:"rgba(0,0,0,0.35)" } } }}>
          <DialogHeader title="Edit Department" />
          <DialogContent sx={{ pt:"20px !important", px:3, bgcolor:"#fffaf5" }}>
            <Typography variant="caption" sx={{ color:"#9a3412", fontWeight:600, mb:1, display:"block" }}>DEPARTMENT NAME</Typography>
            <TextField autoFocus fullWidth value={editRow?.departmentName || ""} onChange={onEditNameChange} onKeyDown={(e) => e.key === "Enter" && handleEditClick()} />
          </DialogContent>
          <DialogActions sx={{ px:3, pb:3, gap:1, bgcolor:"#fffaf5" }}>
            <Button onClick={() => setEditRow(null)} sx={{ color:"#6b7280", borderRadius:2, fontWeight:600 }}>Cancel</Button>
            <Button variant="contained" color="primary" onClick={handleEditClick} disabled={editSaving} sx={{ px:3, borderRadius:2, fontWeight:700 }}>
              {editSaving ? "Checking…" : "Update"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ══════ EDIT CONFIRM DIALOG ══════ */}
        <Dialog open={editConfirmOpen} onClose={() => setEditConfirmOpen(false)} maxWidth="xs" fullWidth
          slotProps={{ backdrop:{ sx:{ backdropFilter:"blur(6px)", bgcolor:"rgba(0,0,0,0.35)" } } }}>
          <DialogHeader title="Confirm Update" />
          <DialogContent sx={{ pt:"20px !important", px:3, bgcolor:"#fffaf5" }}>
            {pendingEdit?.count > 0 ? (
              <Box sx={{ display:"flex", gap:1.5, alignItems:"flex-start" }}>
                <WarningAmberRoundedIcon sx={{ color:"#f97316", fontSize:26, mt:0.3, flexShrink:0 }} />
                <Box>
                  <Typography sx={{ fontWeight:700, color:"#9a3412", mb:0.5 }}>
                    This will affect {pendingEdit.count} employee{pendingEdit.count !== 1 ? "s" : ""}
                  </Typography>
                  <Typography sx={{ fontSize:"0.86rem", color:"#44403c" }}>
                    Renaming to <strong>"{pendingEdit?.name}"</strong> will automatically update department name for all {pendingEdit.count} employee record{pendingEdit.count !== 1 ? "s" : ""}.
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Typography sx={{ color:"#44403c", fontSize:"0.9rem" }}>
                Rename department to <strong>"{pendingEdit?.name}"</strong>? No employees are currently assigned.
              </Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ px:3, pb:3, gap:1, bgcolor:"#fffaf5" }}>
            <Button onClick={() => setEditConfirmOpen(false)} sx={{ color:"#6b7280", borderRadius:2, fontWeight:600 }}>Cancel</Button>
            <Button variant="contained" color="primary" onClick={handleUpdateConfirmed} disabled={editSaving} sx={{ px:3, borderRadius:2, fontWeight:700 }}>
              {editSaving ? "Updating…" : "Yes, Update"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ── Delete Confirm ── */}
        <ConfirmDialog
          open={!!delId}
          title="Delete Department"
          message="Are you sure you want to permanently delete this department? This action cannot be undone."
          confirmLabel="Delete"
          loading={delLoading}
          onConfirm={handleDelete}
          onCancel={() => setDelId(null)}
        />

      </DashboardLayout>
    </ThemeProvider>
  );
}