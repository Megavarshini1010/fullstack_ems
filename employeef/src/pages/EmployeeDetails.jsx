import React, { useEffect, useState } from "react";
import {
  Drawer, Box, Typography, Avatar, IconButton, Divider,
  Chip, Stack, CircularProgress, Tooltip, Button, Skeleton,
} from "@mui/material";
import CloseRoundedIcon    from "@mui/icons-material/CloseRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import BadgeRoundedIcon    from "@mui/icons-material/BadgeRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import AttachMoneyRoundedIcon from "@mui/icons-material/AttachMoneyRounded";
import { toast } from "react-toastify";
import { getDocuments, downloadDocument } from "../api/services/documentService";

const LABEL_COLORS = [
  ["#FFF7ED", "#9A3412"],
  ["#F0F9FF", "#0369A1"],
  ["#F0FDF4", "#15803D"],
  ["#FDF4FF", "#7E22CE"],
  ["#FFF1F2", "#BE123C"],
];

function InfoRow({ icon, label, value }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5,
        p: 1.5,
        borderRadius: 2,
        bgcolor: "#FAFAF9",
        border: "1px solid #F5F5F4",
      }}
    >
      <Box sx={{ color: "#C2410C", mt: "2px", flexShrink: 0 }}>{icon}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, color: "#1C1917", mt: 0.2, wordBreak: "break-word" }}>
          {value || "—"}
        </Typography>
      </Box>
    </Box>
  );
}

export default function EmployeeDetails({ employee, onClose }) {
  const [docs,    setDocs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [dlId,    setDlId]    = useState(null); // downloading doc id

  useEffect(() => {
    if (!employee) return;
    setLoading(true);
    getDocuments(employee.id)
      .then(setDocs)
      .catch(() => toast.error("Failed to load documents"))
      .finally(() => setLoading(false));
  }, [employee?.id]);

  const handleDownload = async (doc) => {
    try {
      setDlId(doc.id);
      await downloadDocument(employee.id, doc.documentType);
    } catch (err) {
      toast.error(err.message || "Download failed");
    } finally {
      setDlId(null);
    }
  };

  const initials = (employee?.name || "?")
    .split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <Drawer
      anchor="right"
      open={!!employee}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100vw", sm: 420 },
          background: "linear-gradient(160deg, #1C1917 0%, #292524 100%)",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      {/* ── Header ── */}
      <Box
        sx={{
          px: 3, py: 2.5,
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          display: "flex", alignItems: "center", gap: 2,
          flexShrink: 0,
        }}
      >
        <Avatar
          sx={{
            width: 52, height: 52, fontWeight: 800, fontSize: "1.1rem",
            background: "linear-gradient(135deg, #EA580C, #7C2D12)",
            boxShadow: "0 4px 14px rgba(253, 94, 8, 0.4)",
          }}
        >
          {initials}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight:700, fontSize: "1.05rem", color:"#bd540f", noWrap: true, textTransform: "uppercase" }}>
            {employee?.name}
          </Typography>
          <Chip
            label={employee?.role || "No role"}
            size="small"
            sx={{
              mt: 0.5,
              bgcolor: "rgba(234,88,12,0.2)",
              color: "#44180d",
              border: "1px solid rgba(234, 90, 12, 0.83)",
              fontWeight: 600,
              height: 20,
              fontSize: "0.72rem",
            }}
          />
        </Box>

        <IconButton onClick={onClose} size="small"
          sx={{
            color: "rgba(255,255,255,0.6)",
            bgcolor: "rgba(255,255,255,0.08)",
            "&:hover": { bgcolor: "rgba(255,255,255,0.14)" },
          }}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* ── Body ── */}
      <Box sx={{ flex: 1, overflowY: "auto", px: 3, py: 2.5,
        "&::-webkit-scrollbar": { width: 5 },
        "&::-webkit-scrollbar-thumb": { bgcolor: "rgba(197, 70, 19, 0.15)", borderRadius: 4 },
      }}>

        {/* Employee details */}
        <Typography variant="caption"
          sx={{ color: "rgba(170, 53, 7, 0.4)", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Employee Details
        </Typography>

        <Stack spacing={1} sx={{ mt: 1.5, mb: 3 }}>
          <InfoRow icon={<BadgeRoundedIcon fontSize="small" />}    label="Employee ID"  value={employee?.employeeId} />
          <InfoRow icon={<AttachMoneyRoundedIcon fontSize="small" />} label="Salary"    value={employee?.salary?.toLocaleString?.() || employee?.salary} />
          <InfoRow icon={<BusinessRoundedIcon fontSize="small" />} label="Department"   value={employee?.departmentName} />
          <InfoRow icon={<BadgeRoundedIcon fontSize="small" />}    label="Role"         value={employee?.role} />
        </Stack>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", mb: 2.5 }} />

        {/* Documents */}
        <Typography variant="caption"
          sx={{ color: "rgba(53, 9, 9, 0.86)", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Documents
        </Typography>

        <Box sx={{ mt: 1.5 }}>
          {loading ? (
            <Stack spacing={1}>
              {[1, 2].map((i) => (
                <Skeleton key={i} height={56} sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.08)" }} />
              ))}
            </Stack>
          ) : docs.length === 0 ? (
            <Box
              sx={{
                textAlign: "center", py: 4,
                border: "1px dashed rgba(255,255,255,0.12)",
                borderRadius: 2,
              }}
            >
              <DescriptionRoundedIcon sx={{ fontSize: 36, color: "rgba(255,255,255,0.2)", mb: 1 }} />
              <Typography variant="body2" sx={{ color: "rgba(85, 17, 17, 0.56)" }}>
                No documents uploaded yet
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {docs.map((doc, idx) => {
                const [bg, fg] = LABEL_COLORS[idx % LABEL_COLORS.length];
                const isDownloading = dlId === doc.id;
                return (
                  <Box
                    key={doc.id}
                    sx={{
                      display: "flex", alignItems: "center", gap: 1.5,
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: "rgba(150, 12, 12, 0.06)",
                      border: "1px solid rgba(187, 19, 19, 0.08)",
                      "&:hover": { bgcolor: "rgba(255,255,255,0.10)" },
                      transition: "background 0.15s",
                    }}
                  >
                    <Box
                      sx={{
                        width: 38, height: 38, borderRadius: 1.5,
                        bgcolor: bg, display: "flex", alignItems: "center",
                        justifyContent: "center", flexShrink: 0,
                      }}
                    >
                      <DescriptionRoundedIcon sx={{ color: fg, fontSize: 18 }} />
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: "#1a0d0d", noWrap: true, fontSize: "0.82rem" }}>
                        {doc.documentType?.replace(/_/g, " ")}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "rgba(7, 3, 3, 0.45)", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {doc.fileName}
                      </Typography>
                    </Box>

                    <Tooltip title="Download" arrow>
                      <IconButton
                        size="small"
                        onClick={() => handleDownload(doc)}
                        disabled={isDownloading}
                        sx={{
                          color: "#ce550f",
                          bgcolor: "rgba(234,88,12,0.15)",
                          "&:hover": { bgcolor: "rgba(234,88,12,0.3)" },
                          flexShrink: 0,
                        }}
                      >
                        {isDownloading
                          ? <CircularProgress size={14} sx={{ color: "#FED7AA" }} />
                          : <DownloadRoundedIcon fontSize="small" />}
                      </IconButton>
                    </Tooltip>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>
      </Box>

      {/* ── Footer ── */}
      <Box sx={{ px: 3, py: 2, borderTop: "1px solid rgba(80, 14, 14, 0.08)", flexShrink: 0 }}>
        <Button fullWidth onClick={onClose} variant="outlined"
          sx={{
            borderColor: "rgba(172, 54, 18, 0.18)",
            color: "rgba(65, 16, 16, 0.96)",
            fontWeight:800,
            fontSize:"small",
            borderRadius: 2,
            "&:hover": { borderColor: "rgba(211, 110, 16, 0.35)", bgcolor: "rgba(189, 120, 17, 0.06)" },
          }}>
          Close
        </Button>
      </Box>
    </Drawer>
  );
}