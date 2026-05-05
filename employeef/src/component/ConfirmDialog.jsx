import React from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Typography, Box,
} from "@mui/material";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

export default function ConfirmDialog({
  open,
  title = "Confirm",
  message,
  subMessage,
  confirmLabel = "Delete",
  cancelLabel  = "Cancel",
  onConfirm,
  onCancel,
  loading = false,
  severity = "error", // "error" | "warning"
}) {
  const colors = {
    error:   { bg: "#FEF2F2", icon: "#DC2626", btn: "error" },
    warning: { bg: "#FFFBEB", icon: "#D97706", btn: "warning" },
  }[severity] ?? { bg: "#FEF2F2", icon: "#DC2626", btn: "error" };

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogContent sx={{ textAlign: "center", pt: 4, pb: 2 }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            bgcolor: colors.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2,
          }}
        >
          <WarningAmberRoundedIcon sx={{ fontSize: 32, color: colors.icon }} />
        </Box>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          {title}
        </Typography>
        {message && (
          <Typography variant="body2" color="text.secondary">
            {message}
          </Typography>
        )}
        {subMessage && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {subMessage}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, justifyContent: "center", gap: 1 }}>
        <Button
          variant="outlined"
          onClick={onCancel}
          disabled={loading}
          sx={{ minWidth: 100 }}
        >
          {cancelLabel}
        </Button>
        <Button
          variant="contained"
          color={colors.btn}
          onClick={onConfirm}
          disabled={loading}
          sx={{ minWidth: 100 }}
        >
          {loading ? "Please wait…" : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}