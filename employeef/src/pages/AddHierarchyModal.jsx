import React, { useEffect, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, LinearProgress,
  InputAdornment, Box, Typography,
} from "@mui/material";
import AccountTreeRoundedIcon  from "@mui/icons-material/AccountTreeRounded";
import BadgeRoundedIcon        from "@mui/icons-material/BadgeRounded";
import LayersRoundedIcon       from "@mui/icons-material/LayersRounded";
import PersonSearchRoundedIcon from "@mui/icons-material/PersonSearchRounded";
import { toast } from "react-toastify";
import { assign, update } from "../api/services/hierarchyService";
import { getEmployees }   from "../api/services/employeeService";

export default function AddHierarchyModal({ open, editData, onClose }) {
  const [employees,        setEmployees]        = useState([]);
  const [empLoading,       setEmpLoading]       = useState(false);
  const [selectedEmpId,    setSelectedEmpId]    = useState("");
  const [designation,      setDesignation]      = useState("");
  const [designationLevel, setDesignationLevel] = useState("");
  const [managerId,        setManagerId]        = useState("");
  const [saving,           setSaving]           = useState(false);

  const isEdit = !!editData;

  // Load all employees for dropdowns
  useEffect(() => {
    if (!open) return;
    setEmpLoading(true);
    // fetch a large page to get all employees for dropdown
    getEmployees(0, 200)
      .then((res) => setEmployees(res.content ?? []))
      .catch(() => toast.error("Failed to load employees"))
      .finally(() => setEmpLoading(false));
  }, [open]);

  // Populate form when editing
  useEffect(() => {
    if (editData) {
      setSelectedEmpId(editData.employeeId ?? "");
      setDesignation(editData.designation ?? "");
      setDesignationLevel(editData.designationLevel ?? "");
      setManagerId(editData.managerId ?? "");
    } else {
      resetForm();
    }
  }, [editData]);

  const resetForm = () => {
    setSelectedEmpId(""); setDesignation("");
    setDesignationLevel(""); setManagerId("");
  };

  const handleSave = async () => {
    if (!selectedEmpId)   { toast.error("Select an employee"); return; }
    if (!designation.trim()) { toast.error("Designation is required"); return; }
    if (!designationLevel || Number(designationLevel) < 1) {
      toast.error("Designation level must be at least 1"); return;
    }

    const payload = {
      employeeId:       selectedEmpId,
      designation:      designation.trim(),
      designationLevel: Number(designationLevel),
      managerId:        managerId || null,   // null = top-level (no manager)
    };

    try {
      setSaving(true);
      if (isEdit) {
        await update(editData.id, payload);
        toast.success("Hierarchy updated successfully");
      } else {
        await assign(payload);
        toast.success("Hierarchy assigned successfully");
      }
      resetForm();
      onClose(true); // true = refresh tree
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        (isEdit ? "Update failed" : "Failed to assign hierarchy");
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => { resetForm(); onClose(false); };

  // Manager dropdown excludes the selected employee itself
  const managerOptions = employees.filter(
    (e) => String(e.id) !== String(selectedEmpId)
  );

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <AccountTreeRoundedIcon sx={{ color: "#C2410C" }} />
          {isEdit ? "Edit Hierarchy" : "Assign Hierarchy"}
        </Box>
      </DialogTitle>

      {saving && <LinearProgress color="primary" />}

      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: "16px !important" }}>

        {/* Employee */}
        <TextField
          select fullWidth label="Employee *"
          value={selectedEmpId}
          onChange={(e) => { setSelectedEmpId(e.target.value); setManagerId(""); }}
          disabled={isEdit || empLoading}
          helperText={isEdit ? "Cannot change employee on edit" : "Select the employee to place in hierarchy"}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PersonSearchRoundedIcon fontSize="small" sx={{ color: "text.secondary" }} />
              </InputAdornment>
            ),
          }}
        >
          {empLoading
            ? <MenuItem disabled>Loading employees…</MenuItem>
            : employees.map((e) => (
                <MenuItem key={e.id} value={e.id}>
                  {e.name}
                  {e.departmentName && (
                    <Typography variant="caption" sx={{ color: "text.secondary", ml: 1 }}>
                      — {e.departmentName}
                    </Typography>
                  )}
                </MenuItem>
              ))
          }
        </TextField>

        {/* Designation */}
        <TextField
          fullWidth label="Designation *"
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
          placeholder="e.g. Senior Software Engineer"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <BadgeRoundedIcon fontSize="small" sx={{ color: "text.secondary" }} />
              </InputAdornment>
            ),
          }}
        />

        {/* Designation Level */}
        <TextField
          fullWidth label="Designation Level *"
          type="number"
          value={designationLevel}
          onChange={(e) => setDesignationLevel(e.target.value)}
          placeholder="e.g. 1 = CEO, 2 = VP, 3 = Manager…"
          inputProps={{ min: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LayersRoundedIcon fontSize="small" sx={{ color: "text.secondary" }} />
              </InputAdornment>
            ),
          }}
          helperText="Level 1 = top of org (CEO/Director). Higher numbers = lower in hierarchy."
        />

        {/* Manager (optional) */}
        <TextField
          select fullWidth label="Reports To (Manager)"
          value={managerId}
          onChange={(e) => setManagerId(e.target.value)}
          helperText="Leave blank if this is a top-level position"
        >
          <MenuItem value="">
            <em>— No Manager (Top Level) —</em>
          </MenuItem>
          {managerOptions.map((e) => (
            <MenuItem key={e.id} value={e.id}>
              {e.name}
              {e.departmentName && (
                <Typography variant="caption" sx={{ color: "text.secondary", ml: 1 }}>
                  — {e.departmentName}
                </Typography>
              )}
            </MenuItem>
          ))}
        </TextField>

      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={handleClose} disabled={saving} sx={{ color: "text.secondary" }}>
          Cancel
        </Button>
        <Button
          variant="contained" onClick={handleSave} disabled={saving}
          startIcon={<AccountTreeRoundedIcon />}
        >
          {saving ? "Saving…" : isEdit ? "Update" : "Assign"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

