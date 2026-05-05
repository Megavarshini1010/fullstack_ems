import React, { useEffect, useState } from "react";
import {
  Box, Typography, Button, Paper, Avatar, Chip, Stack,
  CircularProgress, Drawer, IconButton, Divider,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import AccountTreeRoundedIcon   from "@mui/icons-material/AccountTreeRounded";
import ChevronRightRoundedIcon  from "@mui/icons-material/ChevronRightRounded";
import ExpandMoreRoundedIcon    from "@mui/icons-material/ExpandMoreRounded";
import CloseRoundedIcon         from "@mui/icons-material/CloseRounded";
import UnfoldMoreRoundedIcon    from "@mui/icons-material/UnfoldMoreRounded";
import UnfoldLessRoundedIcon    from "@mui/icons-material/UnfoldLessRounded";
import BusinessCenterRoundedIcon from "@mui/icons-material/BusinessCenterRounded";
import GroupsRoundedIcon        from "@mui/icons-material/GroupsRounded";
import BadgeRoundedIcon         from "@mui/icons-material/BadgeRounded";
import ApartmentRoundedIcon     from "@mui/icons-material/ApartmentRounded";

import { toast } from "react-toastify";
import DashboardLayout from "../layout/DashboardLayout";
import { getHierarchyRoots, getSubordinates } from "../api/services/hierarchyService";
import AddHierarchyModal from "./AddHierarchyModal";

// ── Orange Theme ──────────────────────────────────────────────────────────────
const orangeTheme = createTheme({
  palette: {
    primary: { main: "#ea580c", light: "#f97316", dark: "#c2410c", contrastText: "#fff" },
  },
});

// ── Level color palette (CEO=1 → VP=2 → Director=3 → Manager=4 …) ────────────
const LEVEL_PALETTE = [
  { bg: "linear-gradient(135deg,#7C2D12,#EA580C)", border: "#EA580C" }, // L1 CEO
  { bg: "linear-gradient(135deg,#1E3A5F,#0284C7)", border: "#0284C7" }, // L2 VP
  { bg: "linear-gradient(135deg,#14532D,#16A34A)", border: "#16A34A" }, // L3 Director
  { bg: "linear-gradient(135deg,#4C1D95,#7C3AED)", border: "#7C3AED" }, // L4 Manager
  { bg: "linear-gradient(135deg,#7F1D1D,#DC2626)", border: "#DC2626" }, // L5 Lead
  { bg: "linear-gradient(135deg,#164E63,#0891B2)", border: "#0891B2" }, // L6+
];

const DESIGNATION_LABELS = {
  1: "C-Suite", 2: "Vice President", 3: "Director",
  4: "Manager",  5: "Team Lead",     6: "Senior Staff", 7: "Staff",
};

const getLevelPalette = (lvl) => LEVEL_PALETTE[(lvl - 1) % LEVEL_PALETTE.length];

// ─────────────────────────────────────────────────────────────────────────────
// TOP-LEVEL helpers (MUST be outside every other component)
// ─────────────────────────────────────────────────────────────────────────────

function NodeAvatar({ name, level, size = 48 }) {
  const initials = (name || "?")
    .split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const pal = getLevelPalette(level);
  return (
    <Avatar sx={{
      width: size, height: size,
      fontSize: size * 0.36, fontWeight: 800,
      background: pal.bg,
      boxShadow: `0 4px 12px ${pal.border}55`,
      border: `2px solid ${pal.border}`,
    }}>
      {initials}
    </Avatar>
  );
}

function ConnectorLine({ hasChildren, expanded }) {
  if (!hasChildren) return null;
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", my: 0.5 }}>
      <Box sx={{ width: 2, height: 16, bgcolor: "#fed7aa" }} />
      <Box sx={{
        width: 16, height: 16, borderRadius: "50%",
        bgcolor: expanded ? "#ea580c" : "#fed7aa",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "background 0.2s",
      }}>
        {expanded
          ? <ExpandMoreRoundedIcon sx={{ fontSize: 12, color: "#fff" }} />
          : <ChevronRightRoundedIcon sx={{ fontSize: 12, color: "#9a3412" }} />
        }
      </Box>
    </Box>
  );
}

// DetailRow — defined at top level so React never recreates it during render
function DetailRow({ icon, label, value }) {
  return (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 1.5 }}>
      <Box sx={{ color: "#ea580c", mt: 0.1 }}>{icon}</Box>
      <Box>
        <Typography sx={{
          fontSize: "0.7rem", color: "#9a3412", fontWeight: 600,
          textTransform: "uppercase", letterSpacing: "0.05em",
        }}>
          {label}
        </Typography>
        <Typography sx={{ fontSize: "0.85rem", color: "#431407", fontWeight: 600, mt: 0.1 }}>
          {value || "—"}
        </Typography>
      </Box>
    </Box>
  );
}

// ── HierarchyNode ─────────────────────────────────────────────────────────────
function HierarchyNode({ node, level, onNodeClick, forceExpanded }) {
  const [expanded, setExpanded] = useState(false);
  const [children, setChildren] = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [fetched,  setFetched]  = useState(false);

  // Expand/collapse from parent "Expand All / Collapse All"
  React.useEffect(() => {
    if (forceExpanded === true  && !expanded) doExpand();
    if (forceExpanded === false && expanded)  setExpanded(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceExpanded]);

  const doExpand = async () => {
    if (fetched) { setExpanded(true); return; }
    try {
      setLoading(true);
      const data = await getSubordinates(node.mongoEmployeeId || node.employeeId);
      setChildren(data || []);
      setFetched(true);
      setExpanded(true);
    } catch {
      toast.error("Failed to load subordinates");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    if (expanded) setExpanded(false); else doExpand();
  };

  const pal     = getLevelPalette(level);
  const hasKids = node.hasSubordinates !== false;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      {/* Card */}
      <Paper elevation={0} onClick={() => onNodeClick(node)} sx={{
        p: 1.8, borderRadius: 3, cursor: "pointer",
        border: `2px solid ${expanded ? pal.border : "#fed7aa"}`,
        minWidth: 180, maxWidth: 220,
        background: expanded
          ? `linear-gradient(135deg,${pal.border}10,${pal.border}05)`
          : "#fff",
        boxShadow: expanded
          ? `0 8px 24px ${pal.border}30`
          : "0 2px 8px rgba(0,0,0,0.06)",
        transition: "all 0.2s",
        "&:hover": {
          border: `2px solid ${pal.border}`,
          boxShadow: `0 8px 24px ${pal.border}30`,
          transform: "translateY(-2px)",
        },
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <NodeAvatar name={node.employeeName} level={level} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{
              fontWeight: 800, fontSize: "0.82rem", color: "#431407", lineHeight: 1.2,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {node.employeeName || "Unknown"}
            </Typography>
            <Typography sx={{
              fontSize: "0.72rem", color: "#9a3412", fontWeight: 600, mt: 0.3,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {node.designation || "—"}
            </Typography>
          </Box>
        </Box>

        {node.departmentName && (
          <Chip
            icon={<ApartmentRoundedIcon sx={{ fontSize: "11px !important" }} />}
            label={node.departmentName}
            size="small"
            sx={{ mt: 1, fontSize: "0.68rem", height: 20, bgcolor: "#fff7ed",
              color: "#9a3412", border: "1px solid #fed7aa", fontWeight: 600, maxWidth: "100%" }}
          />
        )}

        {node.roles && node.roles.length > 0 && (
          <Box sx={{ mt: 0.5, display: "flex", gap: 0.5, flexWrap: "wrap" }}>
            {node.roles.slice(0, 2).map((r, i) => (
              <Chip key={i} label={r} size="small"
                sx={{ fontSize: "0.65rem", height: 18,
                  bgcolor: `${pal.border}15`, color: "#431407", fontWeight: 600 }} />
            ))}
            {node.roles.length > 2 && (
              <Chip label={`+${node.roles.length - 2}`} size="small"
                sx={{ fontSize: "0.65rem", height: 18, color: "#9a3412" }} />
            )}
          </Box>
        )}

        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1 }}>
          <Chip
            label={`L${node.designationLevel || level}`}
            size="small"
            sx={{ fontSize: "0.65rem", height: 18,
              background: pal.bg, color: "#fff", fontWeight: 800, border: "none" }}
          />
          {node.employeeId && (
            <Typography sx={{ fontSize: "0.62rem", color: "#c2410c", fontWeight: 700 }}>
              {node.employeeId}
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Expand toggle */}
      {(hasKids || (fetched && children.length > 0)) && (
        <Box onClick={handleToggle} sx={{ cursor: "pointer", zIndex: 1 }}>
          {loading
            ? <Box sx={{ my: 0.5 }}><CircularProgress size={14} sx={{ color: "#ea580c" }} /></Box>
            : <ConnectorLine hasChildren={true} expanded={expanded} />
          }
        </Box>
      )}

      {/* Children */}
      {expanded && children.length > 0 && (
        <Box sx={{ position: "relative", mt: 0 }}>
          {children.length > 1 && (
            <Box sx={{
              position: "absolute", top: 0, left: "50%",
              transform: "translateX(-50%)",
              width: "calc(100% - 220px)",
              height: 2, bgcolor: "#fed7aa", zIndex: 0,
            }} />
          )}
          <Box sx={{ display: "flex", gap: 3, alignItems: "flex-start", pt: 1 }}>
            {children.map((child) => (
              <Box key={child.id || child.employeeId}
                sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <Box sx={{ width: 2, height: 16, bgcolor: "#fed7aa" }} />
                <HierarchyNode
                  node={child}
                  level={(node.designationLevel || level) + 1}
                  onNodeClick={onNodeClick}
                  forceExpanded={forceExpanded}
                />
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {expanded && fetched && children.length === 0 && (
        <Box sx={{ mt: 1 }}>
          <Typography variant="caption" sx={{ color: "#c2410c", fontStyle: "italic" }}>
            No direct reports
          </Typography>
        </Box>
      )}
    </Box>
  );
}

// ── NodeDrawer ────────────────────────────────────────────────────────────────
function NodeDrawer({ node, onClose }) {
  if (!node) return null;
  const level = node.designationLevel || 1;
  const pal   = getLevelPalette(level);

  return (
    <Drawer anchor="right" open={!!node} onClose={onClose}
      PaperProps={{ sx: { width: 340, background: "#fff", borderLeft: "3px solid #fed7aa" } }}>

      {/* Coloured header */}
      <Box sx={{ background: pal.bg, p: 3, position: "relative" }}>
        <IconButton onClick={onClose} size="small" sx={{
          position: "absolute", top: 12, right: 12,
          color: "#fff", bgcolor: "rgba(255,255,255,0.2)",
          "&:hover": { bgcolor: "rgba(255,255,255,0.35)" },
        }}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
        <NodeAvatar name={node.employeeName} level={level} size={60} />
        <Typography sx={{ fontWeight: 800, fontSize: "1.1rem", color: "#fff", mt: 1.5 }}>
          {node.employeeName}
        </Typography>
        <Typography sx={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.85)", fontWeight: 600 }}>
          {node.designation}
        </Typography>
        <Chip
          label={`Level ${level} · ${DESIGNATION_LABELS[level] || "Staff"}`}
          size="small"
          sx={{ mt: 1, bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 700, fontSize: "0.7rem" }}
        />
      </Box>

      {/* Body */}
      <Box sx={{ p: 2.5, overflowY: "auto" }}>
        <Typography sx={{ fontWeight: 800, color: "#431407", mb: 2,
          fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Employee Details
        </Typography>

        <DetailRow
          icon={<BadgeRoundedIcon sx={{ fontSize: 18 }} />}
          label="Employee ID"
          value={node.employeeId}
        />
        <DetailRow
          icon={<BusinessCenterRoundedIcon sx={{ fontSize: 18 }} />}
          label="Designation"
          value={node.designation}
        />
        <DetailRow
          icon={<ApartmentRoundedIcon sx={{ fontSize: 18 }} />}
          label="Department"
          value={node.departmentName}
        />

        {node.roles && node.roles.length > 0 && (
          <Box sx={{ mb: 1.5 }}>
            <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
              <GroupsRoundedIcon sx={{ fontSize: 18, color: "#ea580c", mt: 0.1 }} />
              <Box>
                <Typography sx={{ fontSize: "0.7rem", color: "#9a3412", fontWeight: 600,
                  textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Roles
                </Typography>
                <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ mt: 0.5 }}>
                  {node.roles.map((r, i) => (
                    <Chip key={i} label={r} size="small"
                      sx={{ bgcolor: "#fff7ed", color: "#c2410c",
                        border: "1px solid #fed7aa", fontWeight: 600, fontSize: "0.72rem" }} />
                  ))}
                </Stack>
              </Box>
            </Box>
          </Box>
        )}

        {node.managerId && (
          <>
            <Divider sx={{ my: 2, borderColor: "#fed7aa" }} />
            <Typography sx={{ fontWeight: 800, color: "#431407", mb: 2,
              fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Reports To
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1.5,
              bgcolor: "#fff7ed", borderRadius: 2, border: "1px solid #fed7aa" }}>
              <NodeAvatar name={node.managerName} level={Math.max(1, level - 1)} size={36} />
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: "0.85rem", color: "#431407" }}>
                  {node.managerName}
                </Typography>
                <Typography sx={{ fontSize: "0.72rem", color: "#9a3412" }}>
                  {node.managerId}
                </Typography>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
}

// ── MAIN PAGE ─────────────────────────────────────────────────────────────────
export default function Hierarchy() {
  const [roots,         setRoots]         = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [selectedNode,  setSelectedNode]  = useState(null);
  const [forceExpanded, setForceExpanded] = useState(null);
  const [openAddModal,  setOpenAddModal]  = useState(false);

  useEffect(() => { fetchRoots(); }, []);

  const fetchRoots = async () => {
    try {
      setLoading(true);
      const data = await getHierarchyRoots();
      const sorted = (Array.isArray(data) ? data : [data])
        .sort((a, b) => (a.designationLevel || 99) - (b.designationLevel || 99));
      setRoots(sorted);
    } catch {
      toast.error("Failed to load hierarchy");
    } finally {
      setLoading(false);
    }
  };

  const expandAll = () => {
    setForceExpanded(true);
    setTimeout(() => setForceExpanded(null), 300);
  };

  const collapseAll = () => {
    setForceExpanded(false);
    setTimeout(() => setForceExpanded(null), 300);
  };

  return (
    <ThemeProvider theme={orangeTheme}>
      <DashboardLayout>

        {/* Header */}
        <Box sx={{
          background: "linear-gradient(135deg,#fff7ed 0%,#ffedd5 100%)",
          border: "1px solid #fed7aa", borderRadius: 3, p: 3, mb: 3,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{
              width: 48, height: 48, borderRadius: 2,
              background: "linear-gradient(135deg,#ea580c,#f97316)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 12px rgba(234,88,12,0.3)",
            }}>
              <AccountTreeRoundedIcon sx={{ color: "#fff", fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: "#431407" }}>
                Organisation Hierarchy
              </Typography>
              <Typography variant="body2" sx={{ color: "#9a3412", mt: 0.2 }}>
                {loading ? "Loading…" : `${roots.length} top-level position${roots.length !== 1 ? "s" : ""}`}
              </Typography>
            </Box>
          </Box>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <Button size="small" variant="outlined"
              startIcon={<UnfoldLessRoundedIcon />} onClick={collapseAll}
              sx={{ borderColor: "#fed7aa", color: "#9a3412", fontWeight: 600,
                "&:hover": { borderColor: "#ea580c", bgcolor: "#fff7ed" } }}>
              Collapse All
            </Button>
            <Button size="small" variant="outlined"
              startIcon={<UnfoldMoreRoundedIcon />} onClick={expandAll}
              sx={{ borderColor: "#fed7aa", color: "#9a3412", fontWeight: 600,
                "&:hover": { borderColor: "#ea580c", bgcolor: "#fff7ed" } }}>
              Expand All
            </Button>
            <Button variant="contained" size="small"
              startIcon={<AccountTreeRoundedIcon />}
              onClick={() => setOpenAddModal(true)}
              sx={{
                background: "linear-gradient(90deg,#ea580c,#f97316)",
                fontWeight: 700, borderRadius: 2, px: 2,
                boxShadow: "0 4px 12px rgba(234,88,12,0.35)",
                "&:hover": { background: "linear-gradient(90deg,#c2410c,#ea580c)" },
              }}>
              Add
            </Button>
          </Stack>
        </Box>

        {/* Level Legend */}
        <Stack direction="row" spacing={1.5} sx={{ mb: 2.5 }} flexWrap="wrap">
          {LEVEL_PALETTE.slice(0, 5).map((pal, i) => (
            <Chip key={i}
              label={`L${i + 1} · ${DESIGNATION_LABELS[i + 1]}`}
              size="small"
              sx={{
                background: pal.bg, color: "#fff",
                fontWeight: 700, fontSize: "0.7rem", height: 22,
                boxShadow: `0 2px 6px ${pal.border}40`,
              }}
            />
          ))}
        </Stack>

        {/* Tree canvas */}
        <Paper elevation={0} sx={{
          p: 4, border: "1px solid #fed7aa", borderRadius: 3,
          boxShadow: "0 4px 20px rgba(234,88,12,0.06)",
          overflowX: "auto", minHeight: 300,
        }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress sx={{ color: "#ea580c" }} />
            </Box>
          ) : roots.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <AccountTreeRoundedIcon sx={{ fontSize: 64, color: "#fed7aa", mb: 2 }} />
              <Typography sx={{ fontWeight: 700, color: "#9a3412", fontSize: "1.1rem" }}>
                No hierarchy defined yet
              </Typography>
              <Typography sx={{ color: "#c2410c", mt: 0.5 }}>
                Click "Add" to assign employees to the hierarchy.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: "flex", gap: 6, alignItems: "flex-start", minWidth: "max-content" }}>
              {roots.map((root) => (
                <HierarchyNode
                  key={root.id || root.employeeId}
                  node={root}
                  level={root.designationLevel || 1}
                  onNodeClick={setSelectedNode}
                  forceExpanded={forceExpanded}
                />
              ))}
            </Box>
          )}
        </Paper>

        <NodeDrawer node={selectedNode} onClose={() => setSelectedNode(null)} />

        <AddHierarchyModal
          open={openAddModal}
          editData={null}
          onClose={(refresh) => {
            setOpenAddModal(false);
            if (refresh) fetchRoots();
          }}
        />

      </DashboardLayout>
    </ThemeProvider>
  );
}