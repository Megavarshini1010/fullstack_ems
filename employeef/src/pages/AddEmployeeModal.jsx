import React, { useEffect, useState } from "react";
import {
  Box, Button, TextField, MenuItem, Typography,
  InputAdornment, LinearProgress, Chip,
  Divider, CircularProgress,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import PersonRoundedIcon         from "@mui/icons-material/PersonRounded";
import CurrencyRupeeRoundedIcon  from "@mui/icons-material/CurrencyRupeeRounded";
import BusinessRoundedIcon       from "@mui/icons-material/BusinessRounded";
import WorkRoundedIcon           from "@mui/icons-material/WorkRounded";
import ArrowBackRoundedIcon      from "@mui/icons-material/ArrowBackRounded";
import SaveRoundedIcon           from "@mui/icons-material/SaveRounded";
import PersonAddAlt1RoundedIcon  from "@mui/icons-material/PersonAddAlt1Rounded";
import EditNoteRoundedIcon       from "@mui/icons-material/EditNoteRounded";
import CheckCircleRoundedIcon    from "@mui/icons-material/CheckCircleRounded";
import { toast }                 from "react-toastify";
import { addEmployee, updateEmployee } from "../api/services/employeeService";
import { getDepartments }        from "../api/services/deptService";
import { getRoles }              from "../api/services/roleService";

const orangeTheme = createTheme({
  palette: {
    primary: { main: "#ea580c", light: "#f97316", dark: "#c2410c", contrastText: "#fff" },
  },
  components: {
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 10,
            backgroundColor: "#fff",
            "& fieldset":             { borderColor: "#fed7aa" },
            "&:hover fieldset":       { borderColor: "#f97316" },
            "&.Mui-focused fieldset": { borderColor: "#ea580c", borderWidth: 2 },
          },
          "& label.Mui-focused": { color: "#ea580c" },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        containedPrimary: {
          background: "linear-gradient(90deg,#ea580c,#f97316)",
          boxShadow: "0 4px 14px rgba(234,88,12,0.35)",
          borderRadius: 10, fontWeight: 700,
          "&:hover": { background: "linear-gradient(90deg,#c2410c,#ea580c)" },
        },
      },
    },
  },
});

// ─── Field label with icon ────────────────────────────────────────────────────
function FieldLabel({ icon: Icon, label, required }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.75 }}>
      <Icon sx={{ fontSize: 16, color: "#ea580c" }} />
      <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#431407", letterSpacing: "0.03em" }}>
        {label}{" "}
        {required && <Box component="span" sx={{ color: "#ea580c" }}>*</Box>}
      </Typography>
    </Box>
  );
}

// ─── Sidebar info card ────────────────────────────────────────────────────────
function SideCard({ icon: Icon, title, desc }) {
  return (
    <Box sx={{
      display: "flex", gap: 1.5, alignItems: "flex-start",
      p: 1.75, borderRadius: 2,
      bgcolor: "rgba(255,255,255,0.6)", border: "1px solid #fed7aa30",
    }}>
      <Box sx={{
        width: 34, height: 34, flexShrink: 0,
        borderRadius: 1.5, bgcolor: "#fff7ed",
        border: "1px solid #fed7aa",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon sx={{ fontSize: 18, color: "#ea580c" }} />
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 700, fontSize: "0.8rem", color: "#431407" }}>{title}</Typography>
        <Typography sx={{ fontSize: "0.74rem", color: "#9a3412", mt: 0.3, lineHeight: 1.4 }}>{desc}</Typography>
      </Box>
    </Box>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function AddEmployeePage({ editData, onClose }) {
  const isEdit = Boolean(editData);

  const [name,          setName]          = useState("");
  const [salary,        setSalary]        = useState("");
  const [departments,   setDepartments]   = useState([]);
  const [roles,         setRoles]         = useState([]);
  const [selectedDept,  setSelectedDept]  = useState("");
  const [filteredRoles, setFilteredRoles] = useState([]);
  const [selectedRole,  setSelectedRole]  = useState("");
  const [loading,       setLoading]       = useState(false);
  const [ddLoading,     setDdLoading]     = useState(true);

  // ── Load dropdowns ──────────────────────────────────────────────────────────
  useEffect(() => {
    Promise.all([getDepartments(), getRoles()])
      .then(([depts, roleList]) => {
        setDepartments(depts);
        setRoles(roleList);
      })
      .catch(() => toast.error("Failed to load departments / roles"))
      .finally(() => setDdLoading(false));
  }, []);

  // ── Populate on edit ────────────────────────────────────────────────────────
  useEffect(() => {
    if (editData) {
      setName(editData.name || "");
      setSalary(String(editData.salary || ""));
      // don't pre-select dept/role on edit — user must choose if they want to change
    } else {
      resetForm();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editData]);

  const resetForm = () => {
    setName(""); setSalary(""); setSelectedDept(""); setSelectedRole(""); setFilteredRoles([]);
  };

  // ── Dept change → filter roles ──────────────────────────────────────────────
  const handleDeptChange = (deptId) => {
    setSelectedDept(deptId);
    setSelectedRole("");
    setFilteredRoles(roles.filter((r) => String(r.departmentId) === String(deptId)));
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!name.trim())                                   { toast.error("Name is required");        return; }
    if (!salary)                                        { toast.error("Salary is required");      return; }
    if (isNaN(Number(salary)) || Number(salary) <= 0)  { toast.error("Enter a valid salary");    return; }

    if (!isEdit) {
      if (!selectedDept) { toast.error("Select a department"); return; }
      if (!selectedRole) { toast.error("Select a role");       return; }
    } else {
      if (selectedDept && !selectedRole) { toast.error("Select a role for the chosen department"); return; }
    }

    try {
      setLoading(true);

      if (isEdit) {
        const payload = { employeeName: name.trim(), salary: Number(salary) };
        if (selectedRole) payload.roleIds = [selectedRole];
        await updateEmployee(editData.id, payload);
        toast.success("Employee updated successfully");
      } else {
        // ── status: "ACTIVE" sent automatically on create ──────────────────
        await addEmployee({
          name:         name.trim(),
          salary:       Number(salary),
          departmentId: selectedDept,
          roleId:       selectedRole,
          status:       "ACTIVE",          // ← auto-active for new employees
        });
        toast.success("Employee added successfully");
      }

      resetForm();
      onClose(true);   // true = refresh list
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data            ||
        err?.message                   ||
        (isEdit ? "Update failed" : "Failed to add employee");
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <ThemeProvider theme={orangeTheme}>
      {/* Full-page overlay */}
      <Box sx={{
        position: "fixed", inset: 0, zIndex: 1300,
        background: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 60%, #fef3c7 100%)",
        display: "flex", flexDirection: "column",
        overflowY: "auto",
      }}>
        {/* Loading bar */}
        {loading && (
          <LinearProgress color="primary" sx={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1400 }} />
        )}

        {/* ── Top Nav ─────────────────────────────────────────────────────── */}
        <Box sx={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          px: { xs: 2, md: 4 }, py: 2,
          borderBottom: "1px solid #fed7aa",
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(10px)",
          position: "sticky", top: 0, zIndex: 10,
        }}>
          {/* Back + breadcrumb */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Button
              startIcon={<ArrowBackRoundedIcon />}
              onClick={() => onClose(false)}
              sx={{
                color: "#9a3412", fontWeight: 700, fontSize: "0.85rem",
                px: 1.5, py: 0.75, borderRadius: 2,
                "&:hover": { bgcolor: "#fff7ed" },
              }}
            >
              Back
            </Button>
            <Divider orientation="vertical" flexItem sx={{ borderColor: "#fed7aa", mx: 0.5 }} />
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Typography
                sx={{ fontSize: "0.8rem", color: "#c2410c", cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                onClick={() => onClose(false)}
              >
                Employees
              </Typography>
              <Typography sx={{ fontSize: "0.8rem", color: "#9a3412", mx: 0.25 }}>/</Typography>
              <Typography sx={{ fontSize: "0.8rem", color: "#431407", fontWeight: 700 }}>
                {isEdit ? "Edit Employee" : "Add Employee"}
              </Typography>
            </Box>
          </Box>

          {/* Page title */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{
              width: 36, height: 36, borderRadius: 2,
              background: "linear-gradient(135deg, #ea580c, #f97316)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 3px 10px rgba(234,88,12,0.3)",
            }}>
              {isEdit
                ? <EditNoteRoundedIcon sx={{ color: "#fff", fontSize: 20 }} />
                : <PersonAddAlt1RoundedIcon sx={{ color: "#fff", fontSize: 20 }} />}
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: "#431407", lineHeight: 1 }}>
                {isEdit ? "Edit Employee" : "Add New Employee"}
              </Typography>
              <Typography sx={{ fontSize: "0.73rem", color: "#9a3412" }}>
                {isEdit ? `Updating: ${editData.name}` : "Fill in the details below"}
              </Typography>
            </Box>
          </Box>

          {/* Save button */}
          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={15} color="inherit" /> : <SaveRoundedIcon />}
            onClick={handleSave}
            disabled={loading}
            sx={{ borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            {loading ? "Saving…" : isEdit ? "Update" : "Add Employee"}
          </Button>
        </Box>

        {/* ── Main content ────────────────────────────────────────────────── */}
        <Box sx={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 320px" },
          gap: 3,
          maxWidth: 1100,
          width: "100%",
          mx: "auto",
          px: { xs: 2, md: 4 },
          py: 4,
          alignItems: "start",
        }}>

          {/* ── LEFT: Form card ───────────────────────────────────────────── */}
          <Box sx={{
            bgcolor: "#fff",
            borderRadius: 3,
            border: "1px solid #fed7aa",
            boxShadow: "0 8px 32px rgba(234,88,12,0.08)",
            overflow: "hidden",
          }}>
            {/* Form fields */}
            <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 3 }}>

              {/* Status badge — shown on create to inform user */}
              {!isEdit && (
                <Box sx={{
                  display: "flex", alignItems: "center", gap: 1,
                  p: 1.25, borderRadius: 2,
                  bgcolor: "#f0fdf4", border: "1px solid #bbf7d0",
                }}>
                  <CheckCircleRoundedIcon sx={{ color: "#16a34a", fontSize: 18 }} />
                  <Typography sx={{ fontSize: "0.8rem", fontWeight: 600, color: "#166534" }}>
                    New employees are automatically set to <strong>Active</strong> status
                  </Typography>
                </Box>
              )}

              {/* Name */}
              <Box>
                <FieldLabel icon={PersonRoundedIcon} label="Full Name" required />
                <TextField
                  fullWidth
                  placeholder="Enter employee's full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonRoundedIcon fontSize="small" sx={{ color: "#ea580c" }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* Salary */}
              <Box>
                <FieldLabel icon={CurrencyRupeeRoundedIcon} label="Salary (₹)" required />
                <TextField
                  fullWidth
                  placeholder="Enter monthly salary"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value.replace(/[^0-9.]/g, ""))}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <CurrencyRupeeRoundedIcon fontSize="small" sx={{ color: "#ea580c" }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* Department */}
              <Box>
                <FieldLabel icon={BusinessRoundedIcon} label="Department" required={!isEdit} />
                {ddLoading
                  ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, py: 1 }}>
                      <CircularProgress size={16} sx={{ color: "#ea580c" }} />
                      <Typography sx={{ fontSize: "0.8rem", color: "#9a3412" }}>Loading departments…</Typography>
                    </Box>
                  ) : (
                    <TextField
                      select fullWidth
                      value={selectedDept}
                      onChange={(e) => handleDeptChange(e.target.value)}
                      helperText={isEdit ? "Select only if you want to change the role" : undefined}
                      SelectProps={{ displayEmpty: true }}
                    >
                      <MenuItem value="" disabled>
                        <Box sx={{ color: "#9a3412", fontSize: "0.85rem", fontStyle: "italic" }}>
                          — Select a department —
                        </Box>
                      </MenuItem>
                      {departments.map((d) => (
                        <MenuItem key={d.id} value={d.id}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <BusinessRoundedIcon sx={{ fontSize: 15, color: "#ea580c" }} />
                            {d.departmentName}
                          </Box>
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
              </Box>

              {/* Role */}
              <Box>
                <FieldLabel icon={WorkRoundedIcon} label="Role" required={!isEdit} />
                <TextField
                  select fullWidth
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  disabled={!selectedDept || ddLoading}
                  helperText={
                    !selectedDept
                      ? "⚠️ Select a department first to see available roles"
                      : filteredRoles.length === 0
                        ? "No roles found in this department"
                        : `${filteredRoles.length} role${filteredRoles.length !== 1 ? "s" : ""} available`
                  }
                  SelectProps={{ displayEmpty: true }}
                >
                  <MenuItem value="" disabled>
                    <Box sx={{ color: "#9a3412", fontSize: "0.85rem", fontStyle: "italic" }}>
                      {!selectedDept ? "— Select a department first —" : "— Select a role —"}
                    </Box>
                  </MenuItem>
                  {filteredRoles.map((r) => (
                    <MenuItem key={r.id} value={r.id}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <WorkRoundedIcon sx={{ fontSize: 15, color: "#ea580c" }} />
                        {r.roleName}
                      </Box>
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
            </Box>
          </Box>

          {/* ── RIGHT: Info sidebar ──────────────────────────────────────── */}
          <Box sx={{
            display: { xs: "none", lg: "flex" },
            flexDirection: "column",
            gap: 2,
          }}>
            {/* Tips card */}
            <Box sx={{
              borderRadius: 3, p: 2.5,
              background: "linear-gradient(135deg, rgba(234,88,12,0.12), rgba(249,115,22,0.08))",
              border: "1px solid #fed7aa",
            }}>
              <Typography sx={{ fontWeight: 800, fontSize: "0.85rem", color: "#431407", mb: 1.5, letterSpacing: "0.02em" }}>
                {isEdit ? "✏️ Editing Tips" : "📋 Quick Tips"}
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
                <SideCard
                  icon={PersonRoundedIcon}
                  title="Full Name"
                  desc="Enter the employee's legal name as it appears on official documents."
                />
                <SideCard
                  icon={CurrencyRupeeRoundedIcon}
                  title="Salary"
                  desc="Enter the gross monthly salary in Indian Rupees (₹)."
                />
                <SideCard
                  icon={BusinessRoundedIcon}
                  title="Department"
                  desc={isEdit ? "Select a department only if you wish to reassign the role." : "Select the department the employee will belong to."}
                />
                <SideCard
                  icon={WorkRoundedIcon}
                  title="Role"
                  desc="Roles are filtered based on the selected department."
                />
              </Box>
            </Box>

            {/* Status info */}
            {!isEdit && (
              <Box sx={{
                borderRadius: 3, p: 2.5,
                bgcolor: "#f0fdf4",
                border: "1px solid #bbf7d0",
              }}>
                <Typography sx={{ fontWeight: 800, fontSize: "0.85rem", color: "#166534", mb: 1 }}>
                  🟢 Auto Status
                </Typography>
                <Typography sx={{ fontSize: "0.78rem", color: "#166534", lineHeight: 1.6 }}>
                  Every new employee is automatically assigned <strong>Active</strong> status upon creation. You can deactivate them later from the employee list.
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}