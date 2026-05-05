package com.citpl.employee.controller;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.citpl.employee.dto.request.EmployeeRequest;
import com.citpl.employee.dto.response.EmployeeDetailsResponse;
import com.citpl.employee.dto.response.EmployeeListResponse;
import com.citpl.employee.model.Employee.EmployeeStatus;
import com.citpl.employee.response.ApiResponse;
import com.citpl.employee.service.EmployeeService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    // ─── CREATE ───────────────────────────────────────────────────────────────
    // POST /api/employees
    @PostMapping
    public ResponseEntity<ApiResponse<EmployeeDetailsResponse>> createEmployee(
            @Valid @RequestBody EmployeeRequest request) {
        return new ResponseEntity<>(
                new ApiResponse<>(201, "Employee created successfully",
                        employeeService.createEmployee(request)),
                HttpStatus.CREATED);
    }

    // ─── GET ALL (Infinite Scroll) ────────────────────────────────────────────
    // GET /api/employees?keyword=&departmentId=&roleId=&status=ACTIVE&page=0&size=15&sortBy=employeeName&sortDir=asc
    @GetMapping
    public ResponseEntity<ApiResponse<Page<EmployeeListResponse>>> getAllEmployees(
            @RequestParam(required = false, defaultValue = "") String keyword,
            @RequestParam(required = false) String departmentId,
            @RequestParam(required = false) String roleId,
            @RequestParam(required = false) EmployeeStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String sortDir) {

        return ResponseEntity.ok(new ApiResponse<>(200, "Employees fetched successfully",
                employeeService.getAllEmployees(keyword, departmentId, roleId, status,
                        page, size, sortBy, sortDir)));
    }

    // ─── GET BY ID (View Modal) ──────────
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<EmployeeDetailsResponse>> getEmployeeById(
            @PathVariable String id) {
        return ResponseEntity.ok(new ApiResponse<>(200, "Employee fetched successfully",
                employeeService.getEmployeeById(id)));
    }

  // ─── UPDATE ──────────
 @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<EmployeeDetailsResponse>> updateEmployee(
            @PathVariable String id,
            @Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(new ApiResponse<>(200, "Employee updated successfully",
                employeeService.updateEmployee(id, request)));
    }
    // ─── PATCH SALARY ────────
@PatchMapping("/{id}/salary")
public ResponseEntity<ApiResponse<EmployeeDetailsResponse>> updateSalary(
        @PathVariable String id,
        @RequestParam Double salary) {
    return ResponseEntity.ok(new ApiResponse<>(200, "Employee salary updated successfully",
            employeeService.updateSalary(id, salary)));
}

    // --- PATCH STATUS ----    
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<EmployeeDetailsResponse>> updateStatus(
            @PathVariable String id,
            @RequestParam EmployeeStatus status) {
        return ResponseEntity.ok(new ApiResponse<>(200, "Employee status updated successfully",
                employeeService.updateStatus(id, status)));
    }

    // ─── SOFT DELETE ────────
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> softDeleteEmployee(@PathVariable String id) {
        employeeService.softDeleteEmployee(id);
        return ResponseEntity.ok(new ApiResponse<>(200, "Employee deleted successfully", null));
    }

    // ─── HARD DELETE (permanent) ─────
    @DeleteMapping("/{id}/permanent")
    public ResponseEntity<ApiResponse<String>> hardDeleteEmployee(@PathVariable String id) {
        employeeService.hardDeleteEmployee(id);
        return ResponseEntity.ok(new ApiResponse<>(200, "Employee permanently deleted", null));
    }
}
