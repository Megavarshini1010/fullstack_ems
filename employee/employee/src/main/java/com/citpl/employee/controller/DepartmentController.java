package com.citpl.employee.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.citpl.employee.dto.request.DepartmentRequest;
import com.citpl.employee.dto.response.DepartmentResponse;
import com.citpl.employee.response.ApiResponse;
import com.citpl.employee.service.DepartmentService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentService departmentService;

    // ─── CREATE ──────
    @PostMapping
    public ResponseEntity<ApiResponse<DepartmentResponse>> createDepartment(
            @Valid @RequestBody DepartmentRequest request) {
        return new ResponseEntity<>(
                new ApiResponse<>(201, "Department created successfully",
                        departmentService.createDepartment(request)),
                HttpStatus.CREATED);
    }

    // ─── GET ALL ────
    @GetMapping
    public ResponseEntity<ApiResponse<List<DepartmentResponse>>> getAllDepartments() {
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Departments fetched successfully",
                        departmentService.getAllDepartments()));
    }

    // ─── GET BY ID ───
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DepartmentResponse>> getDepartmentById(
            @PathVariable String id) {
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Department fetched successfully",
                        departmentService.getDepartmentById(id)));
    }

    // ─── GET EMPLOYEE COUNT ───
    @GetMapping("/{id}/employee-count")
    public ResponseEntity<ApiResponse<Long>> getEmployeeCount(@PathVariable String id) {
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Employee count fetched",
                        departmentService.getEmployeeCountByDepartment(id)));
    }

    // ─── UPDATE ────
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<DepartmentResponse>> updateDepartment(
            @PathVariable String id,
            @Valid @RequestBody DepartmentRequest request) {
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Department updated successfully",
                        departmentService.updateDepartment(id, request)));
    }

    // ─── DELETE (soft, guarded) ─────────
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteDepartment(@PathVariable String id) {
        departmentService.deleteDepartment(id);
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Department deleted successfully", null));
    }
}