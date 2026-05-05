import React, { useEffect, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, LinearProgress,
  InputAdornment,
} from "@mui/material";
import PersonRoundedIcon        from "@mui/icons-material/PersonRounded";
import CurrencyRupeeRoundedIcon from "@mui/icons-material/CurrencyRupeeRounded";
import { toast } from "react-toastify";
import { addEmployee, updateEmployee } from "../api/services/employeeService"; // ← named imports
import { getDepartments } from "../api/services/deptService";
import { getRoles }       from "../api/services/roleService";

export default function AddEmployeeModal({ open, editData, onClose }) {
  const [name,          setName]          = useState("");
  const [salary,        setSalary]        = useState("");
  const [departments,   setDepartments]   = useState([]);
  const [roles,         setRoles]         = useState([]);
  const [selectedDept,  setSelectedDept]  = useState("");
  const [filteredRoles, setFilteredRoles] = useState([]);
  const [selectedRole,  setSelectedRole]  = useState("");
  const [loading,       setLoading]       = useState(false);

  // Load dropdowns once
  useEffect(() => {
    getDepartments().then(setDepartments).catch(() => {});
    getRoles().then(setRoles).catch(() => {});
  }, []);

  // Populate on edit
  useEffect(() => {
    if (editData) {
      setName(editData.name || "");
      setSalary(editData.salary || "");
    } else {
      resetForm();
    }
  }, [editData]);

  const resetForm = () => {
    setName(""); setSalary(""); setSelectedDept(""); setSelectedRole(""); setFilteredRoles([]);
  };

  const handleDeptChange = (deptId) => {
    setSelectedDept(deptId);
    setSelectedRole("");
    const dept = departments.find((d) => d.id === deptId);
    setFilteredRoles(roles.filter((r) => r.departmentName === dept?.departmentName));
  };

  const handleSave = async () => {
    if (!name.trim())                                  { toast.error("Name is required"); return; }
    if (!salary)                                       { toast.error("Salary is required"); return; }
    if (isNaN(Number(salary)) || Number(salary) <= 0) { toast.error("Enter a valid salary"); return; }

    if (!editData) {
      if (!selectedDept) { toast.error("Select a department"); return; }
      if (!selectedRole) { toast.error("Select a role"); return; }
    } else {
      if (selectedDept && !selectedRole) { toast.error("Select a role for the chosen department"); return; }
    }

    try {
      setLoading(true);

      if (editData) {
        const payload = { employeeName: name.trim(), salary: Number(salary) };
        if (selectedRole) payload.roleIds = [selectedRole];
        await updateEmployee(editData.id, payload);
        toast.success("Employee updated successfully");
      } else {
        await addEmployee({ name: name.trim(), salary: Number(salary), departmentId: selectedDept, roleId: selectedRole });
        toast.success("Employee added successfully");
      }

      resetForm();
      onClose(true);

    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        (editData ? "Update failed" : "Failed to add employee");
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => { resetForm(); onClose(false); };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle>{editData ? "Edit Employee" : "Add Employee"}</DialogTitle>
      {loading && <LinearProgress color="primary" />}

      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: "16px !important" }}>
        {/* Name */}
        <TextField
          fullWidth label="Full Name" value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter employee name"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PersonRoundedIcon fontSize="small" sx={{ color: "text.secondary" }} />
              </InputAdornment>
            ),
          }}
        />

        {/* Salary */}
        <TextField
          fullWidth label="Salary" value={salary}
          onChange={(e) => setSalary(e.target.value.replace(/[^0-9.]/g, ""))}
          placeholder="Enter salary amount"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <CurrencyRupeeRoundedIcon fontSize="small" sx={{ color: "text.secondary" }} />
              </InputAdornment>
            ),
          }}
        />

        {/* Department */}
        <TextField select fullWidth label="Department" value={selectedDept}
          onChange={(e) => handleDeptChange(e.target.value)}
          helperText={editData ? "Select if you want to change role" : undefined}>
          {departments.map((d) => (
            <MenuItem key={d.id} value={d.id}>{d.departmentName}</MenuItem>
          ))}
        </TextField>

        {/* Role */}
        <TextField select fullWidth label="Role" value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          disabled={!selectedDept}
          helperText={!selectedDept ? "Select a department first" : undefined}>
          {filteredRoles.length > 0
            ? filteredRoles.map((r) => (
                <MenuItem key={r.id} value={r.id}>{r.role}</MenuItem>
              ))
            : <MenuItem disabled value="">No roles in this department</MenuItem>
          }
        </TextField>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={handleClose} disabled={loading} sx={{ color: "text.secondary" }}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSave} disabled={loading}>
          {loading ? "Saving…" : editData ? "Update" : "Add Employee"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}